import { Router } from 'express';
import { z } from 'zod';
import { listConversations, listMessages, postChatMessage } from '../../controllers/chat-controller.js';
import { validate } from '../../middleware/validate.js';
import { objectId, paginationQuerySchema } from './common-schemas.js';

const router = Router();

const chatMessageSchema = z.object({ message: z.string().min(1), conversationId: objectId.nullable().optional() });

router.post(
  '/',
  validate({
    body: chatMessageSchema,
    query: z.object({}),
    params: z.object({})
  }),
  postChatMessage
);

router.post(
  '/message',
  validate({
    body: chatMessageSchema,
    query: z.object({}),
    params: z.object({})
  }),
  postChatMessage
);

router.get('/conversations', validate({ body: z.object({}), query: paginationQuerySchema, params: z.object({}) }), listConversations);
router.get(
  '/conversations/:id/messages',
  validate({ body: z.object({}), query: paginationQuerySchema, params: z.object({ id: objectId }) }),
  listMessages
);

export default router;
