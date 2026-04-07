import { Router } from 'express';
import { z } from 'zod';
import { listPredictions } from '../../controllers/predictions-controller.js';
import { predictDemandCompat, recommendPriceCompat } from '../../controllers/ai-controller.js';
import { validate } from '../../middleware/validate.js';
import { objectId, paginationQuerySchema } from './common-schemas.js';

const router = Router();

const booleanFlag = z.preprocess((value) => {
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();

    if (normalized === 'true') {
      return true;
    }

    if (normalized === 'false') {
      return false;
    }
  }

  return value;
}, z.boolean());

const aiDemandSchema = z
  .object({
    productId: objectId.optional(),
    product: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    price: z.coerce.number().min(0).optional(),
    stock: z.coerce.number().int().min(0).optional(),
    event: z.string().optional(),
    sales: z.coerce.number().min(0).optional(),
    horizon: z.coerce.number().int().min(1).max(60).default(7),
    includeEvents: booleanFlag.default(true),
    region: z.string().default('global')
  })
  .refine((value) => value.productId || value.product, { message: 'productId or product is required' });

const aiPricingSchema = z
  .object({
    productId: objectId.optional(),
    product: z.string().min(1).optional(),
    category: z.string().min(1).optional(),
    price: z.coerce.number().min(0).optional(),
    stock: z.coerce.number().int().min(0).optional(),
    event: z.string().optional(),
    sales: z.coerce.number().min(0).optional(),
    objective: z.enum(['maximize_profit', 'maximize_revenue', 'clear_inventory']).default('maximize_profit'),
    minMargin: z.coerce.number().min(0).max(1).optional(),
    maxDiscount: z.coerce.number().min(0).max(1).optional(),
    constraints: z
      .object({
        minMargin: z.coerce.number().min(0).max(1),
        maxDiscount: z.coerce.number().min(0).max(1)
      })
      .optional()
  })
  .refine((value) => value.productId || value.product, { message: 'productId or product is required' });

router.post('/predict-demand', validate({ body: aiDemandSchema, query: z.object({}), params: z.object({}) }), predictDemandCompat);
router.post('/recommend-price', validate({ body: aiPricingSchema, query: z.object({}), params: z.object({}) }), recommendPriceCompat);
router.get('/predictions', validate({ body: z.object({}), query: paginationQuerySchema, params: z.object({}) }), listPredictions);

export default router;
