import axios from 'axios';
import { env } from '../config/env.js';
import { AI_ERROR_CODE } from '../config/constants.js';
import { AppError } from '../utils/app-error.js';

const client = axios.create({
  baseURL: env.AI_SERVICE_URL,
  timeout: 12000
});

const breaker = {
  failures: 0,
  openUntil: 0
};

const canCall = () => Date.now() >= breaker.openUntil;

const registerSuccess = () => {
  breaker.failures = 0;
  breaker.openUntil = 0;
};

const registerFailure = () => {
  breaker.failures += 1;

  if (breaker.failures >= 3) {
    breaker.openUntil = Date.now() + 30000;
  }
};

const mapProduct = (product) => {
  if (!product) {
    return product;
  }

  return {
    ...product,
    id: String(product._id || product.id || ''),
    cost_price: product.costPrice,
    current_price: product.sellingPrice,
    stock_level: product.stock,
    reorder_level: product.reorderLevel,
    expiry_date: product.expiryDate
  };
};

const mapSalesHistory = (salesHistory = []) =>
  salesHistory.map((entry) => ({
    ...entry,
    units_sold: entry.unitsSold,
    unit_price: entry.unitPrice
  }));

const mapCompetitorPrices = (competitorPrices = []) =>
  competitorPrices.map((entry) => ({
    ...entry,
    observed_at: entry.observedAt
  }));

const mapCalendarEvents = (calendarEvents = []) =>
  calendarEvents.map((entry) => ({
    ...entry,
    event_type: entry.eventName || entry.event
  }));

const mapInventoryMovements = (movements = []) =>
  movements.map((entry) => ({
    ...entry,
    product_id: entry.productId,
    movement_type: entry.type
  }));

const normalizePayload = (path, payload) => {
  if (path === '/predict/demand') {
    return {
      ...payload,
      product: mapProduct(payload.product),
      sales_history: mapSalesHistory(payload.salesHistory),
      competitor_prices: mapCompetitorPrices(payload.competitorPrices),
      calendar_events: mapCalendarEvents(payload.calendarEvents),
      include_events: payload.includeEvents
    };
  }

  if (path === '/predict-demand' || path === '/recommend-price' || path === '/analyze-dataset' || path === '/chat') {
    return payload;
  }

  if (path === '/optimize/price' || path === '/optimize/profit') {
    return {
      ...payload,
      product: mapProduct(payload.product),
      sales_history: mapSalesHistory(payload.salesHistory),
      competitor_prices: mapCompetitorPrices(payload.competitorPrices),
      candidate_prices: payload.candidatePrices
    };
  }

  if (path === '/analyze/inventory') {
    return {
      ...payload,
      products: (payload.products || []).map(mapProduct),
      movements: mapInventoryMovements(payload.movements),
      include_expiry: payload.includeExpiry
    };
  }

  if (path === '/dataset/generate') {
    return {
      ...payload,
      row_count: payload.rowCount,
      organization_id: payload.organizationId,
      dataset_name: payload.datasetName
    };
  }

  return payload;
};

const extractResponseData = (body) => {
  if (body?.success === false) {
    throw new AppError(body.error || 'AI service request failed', AI_ERROR_CODE, 502);
  }

  if (body?.data !== undefined) {
    return body.data;
  }

  return body;
};

export const callAiService = async (path, payload) => {
  if (!canCall()) {
    throw new AppError('AI service is temporarily unavailable', AI_ERROR_CODE, 503);
  }

  let lastError;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await client.post(path, normalizePayload(path, payload));

      registerSuccess();
      return extractResponseData(response.data);
    } catch (error) {
      lastError = error;
      registerFailure();
    }
  }

  throw lastError instanceof AppError
    ? lastError
    : new AppError(lastError.response?.data?.error || lastError.message || 'AI service request failed', AI_ERROR_CODE, 502);
};
