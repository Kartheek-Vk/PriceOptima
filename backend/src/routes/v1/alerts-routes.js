import { Router } from 'express';
import { z } from 'zod';
import { listAlerts, markAlertRead, queueAlertScan } from '../../controllers/alerts-controller.js';
import { validate } from '../../middleware/validate.js';
import { objectId, paginationQuerySchema } from './common-schemas.js';

const router = Router();

router.get('/', validate({ body: z.object({}), query: paginationQuerySchema, params: z.object({}) }), listAlerts);
router.post('/scan', validate({ body: z.object({}), query: z.object({}), params: z.object({}) }), queueAlertScan);
router.patch(
  '/:id/read',
  validate({ body: z.object({}), query: z.object({}), params: z.object({ id: objectId }) }),
  markAlertRead
);

export default router;
