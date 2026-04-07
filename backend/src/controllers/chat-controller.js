import { Conversation } from '../models/conversation-model.js';
import { Message } from '../models/message-model.js';
import { asyncHandler } from '../utils/async-handler.js';
import { AppError } from '../utils/app-error.js';
import { sendPaginated, sendSuccess } from '../utils/api.js';
import { buildMeta, getPagination } from '../utils/pagination.js';
import { handleChatMessage } from '../services/chat-service.js';

export const postChatMessage = asyncHandler(async (req, res) => {
  const data = await handleChatMessage({
    organizationId: req.organizationId,
    userId: req.user._id,
    message: req.body.message,
    conversationId: req.body.conversationId || null
  });

  return sendSuccess(res, data);
});

export const listConversations = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = getPagination(req.query);
  const filter = { organizationId: req.organizationId, userId: req.user._id };

  const [data, total] = await Promise.all([
    Conversation.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Conversation.countDocuments(filter)
  ]);

  return sendPaginated(res, data, buildMeta(page, limit, total));
});

export const listMessages = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = getPagination(req.query);
  const conversation = await Conversation.findOne({
    _id: req.params.id,
    organizationId: req.organizationId,
    userId: req.user._id
  }).lean();

  if (!conversation) {
    throw new AppError('Conversation not found', 'NOT_FOUND', 404);
  }

  const filter = {
    organizationId: req.organizationId,
    conversationId: req.params.id
  };

  const [data, total] = await Promise.all([
    Message.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Message.countDocuments(filter)
  ]);

  return sendPaginated(res, data, buildMeta(page, limit, total));
});
