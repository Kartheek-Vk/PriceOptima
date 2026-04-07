import { Router } from 'express';
import { z } from 'zod';
import { getJob } from '../../controllers/jobs-controller.js';
import { validate } from '../../middleware/validate.js';
import { objectId } from './common-schemas.js';

const router = Router();

router.get(
  '/:id',
  validate({ body: z.object({}), query: z.object({}), params: z.object({ id: objectId }) }),
  getJob
);

export default router;
