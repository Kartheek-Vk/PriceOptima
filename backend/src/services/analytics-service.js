import { Product } from '../models/product-model.js';
import { SalesHistory } from '../models/sales-history-model.js';
import { Alert } from '../models/alert-model.js';

const dayKey = (date) => new Date(date).toISOString().slice(0, 10);

export const getDashboardAnalytics = async (organizationId, rangeDays = 30) => {
  const since = new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000);
  const [products, sales, unreadAlerts] = await Promise.all([
    Product.find({ organizationId }).lean(),
    SalesHistory.find({ organizationId, date: { $gte: since } }).lean(),
    Alert.countDocuments({ organizationId, isRead: false })
  ]);

  const productMap = new Map(products.map((product) => [String(product._id), product]));
  const trend = new Map();
  const topProductMap = new Map();
  let totalRevenue = 0;
  let totalMargin = 0;
  let totalUnitsSold = 0;

  for (const sale of sales) {
    const key = dayKey(sale.date);
    const trendEntry = trend.get(key) || { date: key, revenue: 0, unitsSold: 0 };
    trendEntry.revenue += sale.revenue;
    trendEntry.unitsSold += sale.unitsSold;
    trend.set(key, trendEntry);

    totalRevenue += sale.revenue;
    totalUnitsSold += sale.unitsSold;

    const product = productMap.get(String(sale.productId));
    if (product) {
      totalMargin += (sale.unitPrice - product.costPrice) * sale.unitsSold;
      const topEntry = topProductMap.get(String(product._id)) || {
        productId: String(product._id),
        name: product.name,
        revenue: 0,
        unitsSold: 0
      };
      topEntry.revenue += sale.revenue;
      topEntry.unitsSold += sale.unitsSold;
      topProductMap.set(String(product._id), topEntry);
    }
  }

  const topProducts = [...topProductMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const lowStockCount = products.filter((product) => product.stock <= product.reorderLevel).length;

  return {
    revenue: Number(totalRevenue.toFixed(2)),
    margin: Number(totalMargin.toFixed(2)),
    unitsSold: totalUnitsSold,
    averageOrderValue: totalUnitsSold > 0 ? Number((totalRevenue / totalUnitsSold).toFixed(2)) : 0,
    lowStockCount,
    unreadAlerts,
    topProducts,
    demandTrend: [...trend.values()].sort((a, b) => a.date.localeCompare(b.date))
  };
};

export const getTrendAnalytics = async (organizationId, rangeDays = 30, category = null) => {
  const since = new Date(Date.now() - rangeDays * 24 * 60 * 60 * 1000);
  const products = await Product.find({ organizationId, ...(category ? { category } : {}) }).lean();
  const productIds = products.map((product) => product._id);
  const sales = await SalesHistory.find({ organizationId, productId: { $in: productIds }, date: { $gte: since } }).lean();
  const buckets = new Map();

  for (const sale of sales) {
    const key = dayKey(sale.date);
    const bucket = buckets.get(key) || { date: key, revenue: 0, unitsSold: 0 };
    bucket.revenue += sale.revenue;
    bucket.unitsSold += sale.unitsSold;
    buckets.set(key, bucket);
  }

  return [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date));
};
