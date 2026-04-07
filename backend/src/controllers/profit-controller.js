import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/api.js';
import { callAiService } from '../services/ai-client.js';
import { getProductForOrganization, getProductSignals } from '../services/product-context-service.js';
import { storePrediction } from '../services/prediction-service.js';

export const optimizeProfit = asyncHandler(async (req, res) => {
  const { productId, candidatePrices = [] } = req.body;
  const product = await getProductForOrganization(req.organizationId, productId);
  const signals = await getProductSignals(req.organizationId, productId, 30);

  const startedAt = Date.now();
  const result = await callAiService('/optimize/profit', {
    product,
    salesHistory: signals.salesHistory,
    competitorPrices: signals.competitorPrices,
    candidatePrices
  });
  const latencyMs = Date.now() - startedAt;

  await storePrediction({
    organizationId: req.organizationId,
    productId,
    type: 'PROFIT',
    input: req.body,
    output: result,
    confidence: result.confidence,
    modelVersion: result.modelVersion,
    inputSnapshot: { product, ...signals },
    latencyMs,
    reasoning: result.reasoning,
    createdBy: req.user._id
  });

  return sendSuccess(res, result);
});
