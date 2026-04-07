import { Router } from 'express';
import { z } from 'zod';
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct
} from '../../controllers/products-controller.js';
import { validate } from '../../middleware/validate.js';
import { objectId, paginationQuerySchema } from './common-schemas.js';

const router = Router();

const productBody = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  sku: z.string().min(2),
  costPrice: z.number().nonnegative(),
  sellingPrice: z.number().nonnegative(),
  stock: z.number().int().nonnegative(),
  reorderLevel: z.number().int().nonnegative().optional(),
  expiryDate: z.string().datetime().nullable().optional(),
  region: z.string().optional()
});

router.get(
  '/',
  validate({ body: z.object({}), query: paginationQuerySchema, params: z.object({}) }),
  listProducts
);
router.post('/', validate({ body: productBody, query: z.object({}), params: z.object({}) }), createProduct);
router.get(
  '/:id',
  validate({ body: z.object({}), query: z.object({}), params: z.object({ id: objectId }) }),
  getProduct
);
router.put(
  '/:id',
  validate({ body: productBody.partial(), query: z.object({}), params: z.object({ id: objectId }) }),
  updateProduct
);
router.delete(
  '/:id',
  validate({ body: z.object({}), query: z.object({}), params: z.object({ id: objectId }) }),
  deleteProduct
);

export default router;
