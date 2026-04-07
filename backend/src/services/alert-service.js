import { Alert } from '../models/alert-model.js';
import { Product } from '../models/product-model.js';
import { InventoryMovement } from '../models/inventory-movement-model.js';
import { callAiService } from './ai-client.js';
import { getSettingsMap } from './settings-service.js';

const severityRank = { LOW: 1, MEDIUM: 2, HIGH: 3 };
const orderedSeverities = ['LOW', 'MEDIUM', 'HIGH'];

const normalizeMessage = (message) => message.toLowerCase().replace(/\s+/g, ' ').trim();

const dedupeKeyFor = ({ organizationId, productId, type, message }) =>
  `${organizationId}:${productId || 'global'}:${type}:${normalizeMessage(message)}`;

const escalateSeverity = (severity, escalationCount) => {
  if (escalationCount >= 4) {
    return 'HIGH';
  }

  if (escalationCount >= 2 && severityRank[severity] < severityRank.MEDIUM) {
    return 'MEDIUM';
  }

  return severity;
};

export const createDedupedAlert = async ({ organizationId, productId = null, type, severity, message, metadata = {}, createdBy = 'SYSTEM' }) => {
  const dedupeKey = dedupeKeyFor({ organizationId, productId, type, message });
  const existing = await Alert.findOne({ organizationId, dedupeKey, isRead: false });

  if (existing) {
    existing.escalationCount += 1;
    existing.severity = escalateSeverity(existing.severity, existing.escalationCount);
    existing.lastTriggeredAt = new Date();
    existing.metadata = { ...existing.metadata, ...metadata };
    await existing.save();
    return existing;
  }

  return Alert.create({
    organizationId,
    productId,
    type,
    severity,
    message,
    metadata,
    dedupeKey,
    createdBy
  });
};

const severityForExpiry = (daysToExpiry) => {
  if (daysToExpiry <= 3) {
    return 'HIGH';
  }

  if (daysToExpiry <= 7) {
    return 'MEDIUM';
  }

  return 'LOW';
};

const severityForReorder = (currentStock, reorderLevel) => {
  if (currentStock <= Math.max(1, Math.floor(reorderLevel / 2))) {
    return 'HIGH';
  }

  if (currentStock <= reorderLevel) {
    return 'MEDIUM';
  }

  return 'LOW';
};

export const scanAlertsForOrganization = async (organizationId) => {
  const settings = await getSettingsMap(organizationId);
  const products = await Product.find({ organizationId }).lean();
  const productIds = products.map((product) => product._id);
  const movements = await InventoryMovement.find({ organizationId, productId: { $in: productIds } })
    .sort({ timestamp: -1 })
    .limit(500)
    .lean();

  const analysis = await callAiService('/analyze/inventory', {
    products,
    movements,
    settings,
    includeExpiry: true,
    category: null
  });

  for (const risk of analysis.expiryRisks || []) {
    await createDedupedAlert({
      organizationId,
      productId: risk.productId,
      type: 'EXPIRY',
      severity: severityForExpiry(risk.daysToExpiry),
      message: `${risk.name} expires in ${risk.daysToExpiry} day(s) with ${risk.stock} units on hand`,
      metadata: risk
    });
  }

  for (const suggestion of analysis.reorderSuggestions || []) {
    const product = products.find((item) => String(item._id) === String(suggestion.productId));

    await createDedupedAlert({
      organizationId,
      productId: suggestion.productId,
      type: 'LOW_STOCK',
      severity: severityForReorder(suggestion.currentStock, product?.reorderLevel || settings.lowStockThreshold),
      message: `${suggestion.name} is low on stock at ${suggestion.currentStock} units`,
      metadata: suggestion
    });
  }

  return analysis;
};
