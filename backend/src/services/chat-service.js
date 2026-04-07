import { Alert } from '../models/alert-model.js';
import { Conversation } from '../models/conversation-model.js';
import { Message } from '../models/message-model.js';
import { Product } from '../models/product-model.js';
import { callAiService } from './ai-client.js';
import { AppError } from '../utils/app-error.js';

const buildTitle = (message) => `${message.slice(0, 40)}${message.length > 40 ? '...' : ''}`;

const buildChatContext = async (organizationId) => {
  const [lowStockProducts, recentAlerts] = await Promise.all([
    Product.find({ organizationId }).sort({ stock: 1 }).limit(5).lean(),
    Alert.find({ organizationId }).sort({ createdAt: -1 }).limit(5).lean()
  ]);

  return {
    lowStockProducts: lowStockProducts.map((product) => ({
      productId: String(product._id),
      name: product.name,
      stock: product.stock,
      reorderLevel: product.reorderLevel,
      sellingPrice: product.sellingPrice
    })),
    recentAlerts: recentAlerts.map((alert) => ({
      type: alert.type,
      severity: alert.severity,
      message: alert.message
    }))
  };
};

export const ensureConversation = async ({ organizationId, userId, conversationId, seedMessage }) => {
  if (conversationId) {
    const existing = await Conversation.findOne({ _id: conversationId, organizationId, userId });
    if (!existing) {
      throw new AppError('Conversation not found', 'NOT_FOUND', 404);
    }

    return existing;
  }

  return Conversation.create({
    organizationId,
    userId,
    title: buildTitle(seedMessage),
    lastMessageAt: new Date()
  });
};

export const handleChatMessage = async ({ organizationId, userId, message, conversationId }) => {
  const conversation = await ensureConversation({ organizationId, userId, conversationId, seedMessage: message });

  await Message.create({
    organizationId,
    conversationId: conversation._id,
    userId,
    senderRole: 'USER',
    content: message
  });

  const historyDocs = await Message.find({ conversationId: conversation._id }).sort({ createdAt: -1 }).limit(10).lean();
  const context = await buildChatContext(organizationId);

  const aiResponse = await callAiService('/chat/respond', {
    message,
    history: historyDocs.reverse().map((entry) => ({ role: entry.senderRole, content: entry.content })),
    context
  });

  await Message.create({
    organizationId,
    conversationId: conversation._id,
    senderRole: 'ASSISTANT',
    content: aiResponse.reply,
    intent: aiResponse.intent,
    suggestions: aiResponse.suggestions || []
  });

  conversation.lastMessageAt = new Date();
  await conversation.save();

  return {
    reply: aiResponse.reply,
    intent: aiResponse.intent,
    conversationId: String(conversation._id),
    suggestions: aiResponse.suggestions || []
  };
};
