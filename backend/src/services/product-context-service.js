import { CalendarEvent } from '../models/calendar-event-model.js';
import { CompetitorPrice } from '../models/competitor-price-model.js';
import { InventoryMovement } from '../models/inventory-movement-model.js';
import { Product } from '../models/product-model.js';
import { SalesHistory } from '../models/sales-history-model.js';
import { AppError } from '../utils/app-error.js';

export const getProductForOrganization = async (organizationId, productId) => {
  const product = await Product.findOne({ _id: productId, organizationId }).lean();

  if (!product) {
    throw new AppError('Product not found', 'NOT_FOUND', 404);
  }

  return product;
};

export const getProductSignals = async (organizationId, productId, horizon = 30) => {
  const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const until = new Date(Date.now() + horizon * 24 * 60 * 60 * 1000);

  const [salesHistory, competitorPrices, inventoryMovements, calendarEvents] = await Promise.all([
    SalesHistory.find({ organizationId, productId, date: { $gte: since } }).sort({ date: 1 }).lean(),
    CompetitorPrice.find({ organizationId, productId }).sort({ observedAt: -1 }).limit(20).lean(),
    InventoryMovement.find({ organizationId, productId }).sort({ timestamp: -1 }).limit(50).lean(),
    CalendarEvent.find({ organizationId, date: { $lte: until } }).sort({ date: 1 }).lean()
  ]);

  return { salesHistory, competitorPrices, inventoryMovements, calendarEvents };
};
