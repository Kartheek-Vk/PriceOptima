import { InventoryMovement } from '../models/inventory-movement-model.js';
import { Product } from '../models/product-model.js';
import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/api.js';
import { callAiService } from '../services/ai-client.js';
import { getSettingsMap } from '../services/settings-service.js';
import { storePrediction } from '../services/prediction-service.js';

export const analyzeInventory = asyncHandler(async (req, res) => {
  const filter = { organizationId: req.organizationId, ...(req.body.category ? { category: req.body.category } : {}) };
  const products = await Product.find(filter).lean();
  const movements = await InventoryMovement.find({
    organizationId: req.organizationId,
    productId: { $in: products.map((product) => product._id) }
  })
    .sort({ timestamp: -1 })
    .limit(500)
    .lean();
  const settings = await getSettingsMap(req.organizationId);

  const startedAt = Date.now();
  const result = await callAiService('/analyze/inventory', {
    products,
    movements,
    settings,
    category: req.body.category || null,
    includeExpiry: req.body.includeExpiry
  });
  const latencyMs = Date.now() - startedAt;

  await storePrediction({
    organizationId: req.organizationId,
    type: 'INVENTORY',
    input: req.body,
    output: result,
    confidence: result.confidence,
    modelVersion: result.modelVersion,
    inputSnapshot: { productCount: products.length, movementCount: movements.length, settings },
    latencyMs,
    reasoning: result.reasoning,
    createdBy: req.user._id
  });

  return sendSuccess(res, result);
});
