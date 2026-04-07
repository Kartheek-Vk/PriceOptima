import { Router } from 'express';
import { z } from 'zod';
import {
  analyzeDatasetRecords,
  confirmDatasetRecord,
  createDatasetRecord,
  deleteDatasetRecord,
  downloadDataset,
  listDatasetRecords,
  listGeneratedDatasets,
  queueDatasetGeneration
} from '../../controllers/datasets-controller.js';
import { validate } from '../../middleware/validate.js';
import { objectId, paginationQuerySchema } from './common-schemas.js';

const router = Router();

const trimmedString = z.string().trim().min(1);

const datasetRecordSchema = z.object({
  product: trimmedString,
  category: trimmedString,
  price: z.coerce.number().min(0),
  stock: z.coerce.number().int().min(0),
  event: trimmedString.default('Normal Day'),
  sales: z.coerce.number().int().min(0),
  status: z.enum(['pending', 'confirmed']).default('pending')
});

const datasetQuerySchema = paginationQuerySchema.extend({
  search: trimmedString.optional(),
  category: trimmedString.optional(),
  status: z.enum(['pending', 'confirmed']).optional()
});

router.post('/', validate({ body: datasetRecordSchema, query: z.object({}), params: z.object({}) }), createDatasetRecord);
router.get('/', validate({ body: z.object({}), query: datasetQuerySchema, params: z.object({}) }), listDatasetRecords);
router.post(
  '/analyze',
  validate({ body: z.object({ rows: z.array(datasetRecordSchema).optional() }), query: z.object({}), params: z.object({}) }),
  analyzeDatasetRecords
);
router.delete(
  '/:id',
  validate({ body: z.object({}), query: z.object({}), params: z.object({ id: objectId }) }),
  deleteDatasetRecord
);
router.put(
  '/:id/confirm',
  validate({ body: z.object({}), query: z.object({}), params: z.object({ id: objectId }) }),
  confirmDatasetRecord
);

router.post(
  '/generate',
  validate({
    body: z.object({ name: trimmedString, rowCount: z.coerce.number().int().min(100).max(10000) }),
    query: z.object({}),
    params: z.object({})
  }),
  queueDatasetGeneration
);
router.get('/generated', validate({ body: z.object({}), query: paginationQuerySchema, params: z.object({}) }), listGeneratedDatasets);
router.get(
  '/:id/download',
  validate({ body: z.object({}), query: z.object({}), params: z.object({ id: objectId }) }),
  downloadDataset
);

export default router;
