import { Router } from 'express';
import { z } from 'zod';
import { predictDemand } from '../../controllers/demand-controller.js';
import { validate } from '../../middleware/validate.js';
import { objectId } from './common-schemas.js';

const router = Router();

router.post(
  '/predict',
  validate({
    body: z.object({
      productId: objectId,
      horizon: z.number().int().min(1).max(60),
      includeEvents: z.boolean().default(true),
      region: z.string().default('global')
    }),
    query: z.object({}),
    params: z.object({})
  }),
  predictDemand
);

export default router;
