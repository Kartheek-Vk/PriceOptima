import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/api.js';
import { callAiService } from '../services/ai-client.js';
import { createDedupedAlert } from '../services/alert-service.js';
import { getProductForOrganization, getProductSignals } from '../services/product-context-service.js';
import { storePrediction } from '../services/prediction-service.js';

export const predictDemand = asyncHandler(async (req, res) => {
  const { productId, horizon, includeEvents, region } = req.body;
  const product = await getProductForOrganization(req.organizationId, productId);
  const signals = await getProductSignals(req.organizationId, productId, horizon);

  const startedAt = Date.now();
  const result = await callAiService('/predict/demand', {
    product,
    salesHistory: signals.salesHistory,
    competitorPrices: signals.competitorPrices,
    calendarEvents: includeEvents ? signals.calendarEvents : [],
    horizon,
    includeEvents,
    region
  });
  const latencyMs = Date.now() - startedAt;

  const averageConfidence = result.predictions.length
    ? result.predictions.reduce((sum, prediction) => sum + prediction.confidence, 0) / result.predictions.length
    : 0;

  await storePrediction({
    organizationId: req.organizationId,
    productId,
    type: 'DEMAND',
    input: req.body,
    output: result,
    confidence: Number(averageConfidence.toFixed(2)),
    modelVersion: result.modelVersion,
    inputSnapshot: { product, ...signals },
    latencyMs,
    reasoning: result.reasoning,
    createdBy: req.user._id
  });

  const totalPredictedDemand = result.predictions.reduce((sum, item) => sum + item.predictedDemand, 0);
  if (totalPredictedDemand > product.stock) {
    await createDedupedAlert({
      organizationId: req.organizationId,
      productId,
      type: 'DEMAND_SPIKE',
      severity: totalPredictedDemand > product.stock * 1.5 ? 'HIGH' : 'MEDIUM',
      message: `${product.name} demand forecast exceeds available stock`,
      metadata: { totalPredictedDemand, stock: product.stock }
    });
  }

  return sendSuccess(res, {
    productId,
    predictions: result.predictions,
    events: result.events,
    modelVersion: result.modelVersion,
    reasoning: result.reasoning
  });
});
