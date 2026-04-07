import { Router } from 'express';
import { z } from 'zod';
import { optimizeProfit } from '../../controllers/profit-controller.js';
import { validate } from '../../middleware/validate.js';
import { objectId } from './common-schemas.js';

const router = Router();

router.post(
  '/optimize',
  validate({
    body: z.object({
      productId: objectId,
      candidatePrices: z.array(z.number().positive()).optional()
    }),
    query: z.object({}),
    params: z.object({})
  }),
  optimizeProfit
);

export default router;
