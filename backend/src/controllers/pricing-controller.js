import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/api.js';
import { callAiService } from '../services/ai-client.js';
import { createDedupedAlert } from '../services/alert-service.js';
import { getProductForOrganization, getProductSignals } from '../services/product-context-service.js';
import { storePrediction } from '../services/prediction-service.js';

export const optimizePrice = asyncHandler(async (req, res) => {
  const { productId, objective, constraints } = req.body;
  const product = await getProductForOrganization(req.organizationId, productId);
  const signals = await getProductSignals(req.organizationId, productId, 30);

  const startedAt = Date.now();
  const result = await callAiService('/optimize/price', {
    product,
    salesHistory: signals.salesHistory,
    competitorPrices: signals.competitorPrices,
    objective,
    constraints
  });
  const latencyMs = Date.now() - startedAt;

  await storePrediction({
    organizationId: req.organizationId,
    productId,
    type: 'PRICING',
    input: req.body,
    output: result,
    confidence: result.confidence,
    modelVersion: result.modelVersion,
    inputSnapshot: { product, ...signals },
    latencyMs,
    reasoning: result.reasoning,
    createdBy: req.user._id
  });

  const priceDelta = Math.abs(result.recommendedPrice - product.sellingPrice) / Math.max(product.sellingPrice, 1);
  if (priceDelta >= 0.1) {
    await createDedupedAlert({
      organizationId: req.organizationId,
      productId,
      type: 'PRICE_OPPORTUNITY',
      severity: priceDelta >= 0.2 ? 'HIGH' : 'MEDIUM',
      message: `${product.name} has a strong pricing optimization opportunity`,
      metadata: result
    });
  }

  return sendSuccess(res, result);
});
