import { InventoryMovement } from '../models/inventory-movement-model.js';
import { Product } from '../models/product-model.js';
import { asyncHandler } from '../utils/async-handler.js';
import { AppError } from '../utils/app-error.js';
import { sendPaginated, sendSuccess } from '../utils/api.js';
import { buildMeta, getPagination } from '../utils/pagination.js';

export const listProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = getPagination(req.query);
  const filter = { organizationId: req.organizationId };

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { sku: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  const [data, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter)
  ]);

  return sendPaginated(res, data, buildMeta(page, limit, total));
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, organizationId: req.organizationId }).lean();

  if (!product) {
    throw new AppError('Product not found', 'NOT_FOUND', 404);
  }

  return sendSuccess(res, product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({
    organizationId: req.organizationId,
    ...req.body
  });

  await InventoryMovement.create({
    organizationId: req.organizationId,
    productId: product._id,
    type: 'IN',
    quantity: product.stock,
    timestamp: new Date()
  });

  return sendSuccess(res, product, 201);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const existing = await Product.findOne({ _id: req.params.id, organizationId: req.organizationId });

  if (!existing) {
    throw new AppError('Product not found', 'NOT_FOUND', 404);
  }

  const previousStock = existing.stock;
  Object.assign(existing, req.body);
  await existing.save();

  if (typeof req.body.stock === 'number' && req.body.stock !== previousStock) {
    await InventoryMovement.create({
      organizationId: req.organizationId,
      productId: existing._id,
      type: req.body.stock > previousStock ? 'IN' : 'OUT',
      quantity: Math.abs(req.body.stock - previousStock),
      timestamp: new Date()
    });
  }

  return sendSuccess(res, existing);
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndDelete({ _id: req.params.id, organizationId: req.organizationId });

  if (!product) {
    throw new AppError('Product not found', 'NOT_FOUND', 404);
  }

  return sendSuccess(res, { deleted: true, id: req.params.id });
});
