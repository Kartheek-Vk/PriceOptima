import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/api.js';
import { callAiService } from '../services/ai-client.js';
import { createDedupedAlert } from '../services/alert-service.js';
import { getProductForOrganization, getProductSignals } from '../services/product-context-service.js';
import { storePrediction } from '../services/prediction-service.js';

const toAdHocDemandPayload = (body) => ({
  product: body.product,
  category: body.category || 'General',
  price: Number(body.price || 0),
  stock: Number(body.stock || 0),
  event: body.event || 'Normal Day',
  sales: Number(body.sales || 0),
  horizon: Number(body.horizon || 7),
  region: body.region || 'global'
});

const toAdHocPricingPayload = (body) => ({
  product: body.product,
  category: body.category || 'General',
  price: Number(body.price || 0),
  stock: Number(body.stock || 0),
  event: body.event || 'Normal Day',
  sales: Number(body.sales || 0),
  objective: body.objective || 'maximize_profit',
  minMargin: Number(body.minMargin ?? body.constraints?.minMargin ?? 0.12),
  maxDiscount: Number(body.maxDiscount ?? body.constraints?.maxDiscount ?? 0.25)
});

const resolvePricingConstraints = (body) => ({
  minMargin: Number(body.constraints?.minMargin ?? body.minMargin ?? 0.12),
  maxDiscount: Number(body.constraints?.maxDiscount ?? body.maxDiscount ?? 0.25)
});

export const predictDemandCompat = asyncHandler(async (req, res) => {
  let result;
  let productId = null;
  let inputSnapshot = req.body;
  const startedAt = Date.now();

  if (req.body.productId) {
    productId = req.body.productId;

    const product = await getProductForOrganization(req.organizationId, productId);
    const signals = await getProductSignals(req.organizationId, productId, req.body.horizon);

    result = await callAiService('/predict/demand', {
      product,
      salesHistory: signals.salesHistory,
      competitorPrices: signals.competitorPrices,
      calendarEvents: req.body.includeEvents ? signals.calendarEvents : [],
      horizon: req.body.horizon,
      includeEvents: req.body.includeEvents,
      region: req.body.region
    });

    inputSnapshot = { product, ...signals };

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
  } else {
    result = await callAiService('/predict-demand', toAdHocDemandPayload(req.body));
  }

  const latencyMs = Date.now() - startedAt;
  const averageConfidence = result.predictions?.length
    ? result.predictions.reduce((sum, prediction) => sum + prediction.confidence, 0) / result.predictions.length
    : result.confidence ?? 0;

  await storePrediction({
    organizationId: req.organizationId,
    productId,
    type: 'DEMAND',
    input: req.body,
    output: result,
    confidence: Number(Number(averageConfidence || 0).toFixed(2)),
    modelVersion: result.modelVersion,
    inputSnapshot,
    latencyMs,
    reasoning: result.explanation || result.reasoning || '',
    createdBy: req.user._id
  });

  return sendSuccess(res, result);
});

export const recommendPriceCompat = asyncHandler(async (req, res) => {
  let result;
  let productId = null;
  let inputSnapshot = req.body;
  const startedAt = Date.now();

  if (req.body.productId) {
    productId = req.body.productId;

    const product = await getProductForOrganization(req.organizationId, productId);
    const signals = await getProductSignals(req.organizationId, productId, 30);

    result = await callAiService('/optimize/price', {
      product,
      salesHistory: signals.salesHistory,
      competitorPrices: signals.competitorPrices,
      objective: req.body.objective,
      constraints: resolvePricingConstraints(req.body)
    });

    inputSnapshot = { product, ...signals };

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
  } else {
    result = await callAiService('/recommend-price', toAdHocPricingPayload(req.body));
  }

  const latencyMs = Date.now() - startedAt;

  await storePrediction({
    organizationId: req.organizationId,
    productId,
    type: 'PRICING',
    input: req.body,
    output: result,
    confidence: result.confidence ?? null,
    modelVersion: result.modelVersion,
    inputSnapshot,
    latencyMs,
    reasoning: result.explanation || result.reasoning || '',
    createdBy: req.user._id
  });

  return sendSuccess(res, result);
});
