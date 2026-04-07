import { CalendarEvent } from '../models/calendar-event-model.js';
import { Conversation } from '../models/conversation-model.js';
import { CompetitorPrice } from '../models/competitor-price-model.js';
import { Dataset } from '../models/dataset-model.js';
import { DatasetRecord } from '../models/dataset-record-model.js';
import { InventoryMovement } from '../models/inventory-movement-model.js';
import { Job } from '../models/job-model.js';
import { Message } from '../models/message-model.js';
import { Organization } from '../models/organization-model.js';
import { Prediction } from '../models/prediction-model.js';
import { Product } from '../models/product-model.js';
import { SalesHistory } from '../models/sales-history-model.js';
import { Setting } from '../models/setting-model.js';
import { User } from '../models/user-model.js';
import { Alert } from '../models/alert-model.js';
import { env } from '../config/env.js';
import { ensureDefaultSettings, hashPassword } from '../services/auth-service.js';

const categories = ['Beverages', 'Snacks', 'Dairy', 'Frozen'];
const defaultEmail = 'admin@priceoptima.local';

const buildSeedData = async () => {
  const organization = await Organization.create({
    name: 'Demo Retail Group',
    slug: 'demo-retail-group',
    plan: 'enterprise'
  });

  const user = await User.create({
    organizationId: organization._id,
    name: 'Demo Admin',
    email: defaultEmail,
    passwordHash: await hashPassword(env.SEED_PASSWORD),
    role: 'ADMIN'
  });

  await ensureDefaultSettings(organization._id);

  const products = await Product.insertMany(
    Array.from({ length: 8 }, (_, index) => ({
      organizationId: organization._id,
      name: `Product ${index + 1}`,
      category: categories[index % categories.length],
      sku: `SKU-${1000 + index}`,
      costPrice: 5 + index,
      sellingPrice: 8 + index * 1.5,
      stock: 18 + index * 4,
      reorderLevel: 12,
      expiryDate: new Date(Date.now() + (index + 3) * 24 * 60 * 60 * 1000),
      region: 'north'
    }))
  );

  const salesRows = [];
  const movementRows = [];
  const competitorRows = [];

  for (const product of products) {
    for (let day = 60; day >= 1; day -= 1) {
      const date = new Date(Date.now() - day * 24 * 60 * 60 * 1000);
      const unitsSold = 5 + (day % 7) + Math.floor(Math.random() * 5);
      salesRows.push({
        organizationId: organization._id,
        productId: product._id,
        date,
        unitsSold,
        unitPrice: product.sellingPrice,
        region: product.region,
        channel: day % 2 === 0 ? 'store' : 'online',
        promotion: day % 10 === 0 ? 'weekend-promo' : 'none',
        revenue: Number((unitsSold * product.sellingPrice).toFixed(2))
      });
    }

    movementRows.push({
      organizationId: organization._id,
      productId: product._id,
      type: 'IN',
      quantity: product.stock + 25,
      timestamp: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
    });
    movementRows.push({
      organizationId: organization._id,
      productId: product._id,
      type: 'OUT',
      quantity: Math.max(1, Math.floor(product.stock / 3)),
      timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
    });

    competitorRows.push({
      organizationId: organization._id,
      productId: product._id,
      competitor: 'MarketHub',
      price: Number((product.sellingPrice * 0.95).toFixed(2)),
      observedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      region: product.region
    });
  }

  await SalesHistory.insertMany(salesRows);
  await InventoryMovement.insertMany(movementRows);
  await CompetitorPrice.insertMany(competitorRows);
  await CalendarEvent.insertMany([
    {
      organizationId: organization._id,
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      eventName: 'Spring Promo',
      impactFactor: 1.25
    },
    {
      organizationId: organization._id,
      date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      eventName: 'Holiday Weekend',
      impactFactor: 1.4
    }
  ]);

  await DatasetRecord.insertMany(
    products.slice(0, 4).map((product, index) => ({
      organizationId: organization._id,
      product: product.name,
      category: product.category,
      price: product.sellingPrice,
      stock: product.stock,
      event: index % 2 === 0 ? 'Weekend promotion' : 'Normal Day',
      sales: 18 + index * 4,
      status: index % 3 === 0 ? 'confirmed' : 'pending',
      createdBy: user._id
    }))
  );

  return { organization, user };
};

export const ensureDemoData = async () => {
  const existingUser = await User.findOne({ email: defaultEmail }).lean();

  if (existingUser) {
    return {
      organization: await Organization.findById(existingUser.organizationId).lean(),
      user: existingUser,
      created: false
    };
  }

  const data = await buildSeedData();
  return { ...data, created: true };
};

export const resetAndSeedDemoData = async () => {
  await Promise.all([
    SalesHistory.deleteMany({}),
    InventoryMovement.deleteMany({}),
    CompetitorPrice.deleteMany({}),
    CalendarEvent.deleteMany({}),
    Prediction.deleteMany({}),
    Alert.deleteMany({}),
    Conversation.deleteMany({}),
    Message.deleteMany({}),
    Dataset.deleteMany({}),
    DatasetRecord.deleteMany({}),
    Job.deleteMany({}),
    Setting.deleteMany({}),
    Product.deleteMany({}),
    User.deleteMany({}),
    Organization.deleteMany({})
  ]);

  const data = await buildSeedData();
  return { ...data, created: true };
};
