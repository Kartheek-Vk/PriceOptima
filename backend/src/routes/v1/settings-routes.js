import { Router } from 'express';
import { z } from 'zod';
import { getSettings, updateSettings } from '../../controllers/settings-controller.js';
import { validate } from '../../middleware/validate.js';

const router = Router();

const settingsSchema = z.object({
  lowStockThreshold: z.number().int().min(1).optional(),
  expiryWarningDays: z.number().int().min(1).optional(),
  demandSpikeMultiplier: z.number().min(1).max(5).optional(),
  maxDiscount: z.number().min(0).max(1).optional(),
  minMargin: z.number().min(0).max(1).optional(),
  analyticsWindowDays: z.number().int().min(7).max(365).optional()
});

router.get('/', validate({ body: z.object({}), query: z.object({}), params: z.object({}) }), getSettings);
router.put('/', validate({ body: settingsSchema, query: z.object({}), params: z.object({}) }), updateSettings);

export default router;
