import { Prediction } from '../models/prediction-model.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendPaginated } from '../utils/api.js';
import { buildMeta, getPagination } from '../utils/pagination.js';

export const listPredictions = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = getPagination(req.query);
  const filter = { organizationId: req.organizationId };

  if (req.query.type) {
    filter.type = String(req.query.type).toUpperCase();
  }

  if (req.query.productId) {
    filter.productId = req.query.productId;
  }

  const [data, total] = await Promise.all([
    Prediction.find(filter).populate('productId', 'name category sku sellingPrice stock').sort(sort).skip(skip).limit(limit).lean(),
    Prediction.countDocuments(filter)
  ]);

  return sendPaginated(res, data, buildMeta(page, limit, total));
});
