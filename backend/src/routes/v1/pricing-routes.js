import { Router } from 'express';
import { z } from 'zod';
import { optimizePrice } from '../../controllers/pricing-controller.js';
import { validate } from '../../middleware/validate.js';
import { objectId } from './common-schemas.js';

const router = Router();

router.post(
  '/optimize',
  validate({
    body: z.object({
      productId: objectId,
      objective: z.enum(['maximize_profit', 'maximize_revenue', 'clear_inventory']),
      constraints: z.object({
        minMargin: z.number().min(0).max(1),
        maxDiscount: z.number().min(0).max(1)
      })
    }),
    query: z.object({}),
    params: z.object({})
  }),
  optimizePrice
);

export default router;
