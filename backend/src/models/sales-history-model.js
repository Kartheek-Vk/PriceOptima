import mongoose from 'mongoose';

const salesHistorySchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    date: { type: Date, required: true, index: true },
    unitsSold: { type: Number, required: true, min: 0 },
    unitPrice: { type: Number, required: true, min: 0 },
    region: { type: String, default: 'global' },
    channel: { type: String, default: 'store' },
    promotion: { type: String, default: 'none' },
    revenue: { type: Number, required: true, min: 0 }
  },
  { timestamps: false }
);

salesHistorySchema.index({ organizationId: 1, productId: 1, date: -1 });

export const SalesHistory = mongoose.model('SalesHistory', salesHistorySchema, 'sales_history');
