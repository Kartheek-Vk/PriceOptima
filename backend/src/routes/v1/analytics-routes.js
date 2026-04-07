import { Router } from 'express';
import { z } from 'zod';
import {
  dashboardAnalytics,
  queueTrendAnalytics,
  trendAnalytics
} from '../../controllers/analytics-controller.js';
import { validate } from '../../middleware/validate.js';

const router = Router();

router.get(
  '/dashboard',
  validate({ body: z.object({}), query: z.object({ rangeDays: z.coerce.number().int().min(1).max(365).optional() }), params: z.object({}) }),
  dashboardAnalytics
);

router.get(
  '/trends',
  validate({
    body: z.object({}),
    query: z.object({ rangeDays: z.coerce.number().int().min(1).max(365).optional(), category: z.string().optional() }),
    params: z.object({})
  }),
  trendAnalytics
);

router.post(
  '/trends/jobs',
  validate({
    body: z.object({ rangeDays: z.number().int().min(30).max(365), category: z.string().nullable().optional() }),
    query: z.object({}),
    params: z.object({})
  }),
  queueTrendAnalytics
);

export default router;
