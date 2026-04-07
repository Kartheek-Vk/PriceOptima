import { Router } from 'express';
import { z } from 'zod';
import { listPredictions } from '../../controllers/predictions-controller.js';
import { validate } from '../../middleware/validate.js';
import { paginationQuerySchema } from './common-schemas.js';

const router = Router();

router.get('/', validate({ body: z.object({}), query: paginationQuerySchema, params: z.object({}) }), listPredictions);

export default router;
