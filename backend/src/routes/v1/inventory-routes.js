import { Router } from 'express';
import { z } from 'zod';
import { analyzeInventory } from '../../controllers/inventory-controller.js';
import { validate } from '../../middleware/validate.js';

const router = Router();

router.post(
  '/analyze',
  validate({
    body: z.object({
      category: z.string().nullable().optional(),
      includeExpiry: z.boolean().default(true)
    }),
    query: z.object({}),
    params: z.object({})
  }),
  analyzeInventory
);

export default router;
