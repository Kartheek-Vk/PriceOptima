import mongoose from 'mongoose';

const competitorPriceSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    competitor: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    observedAt: { type: Date, default: Date.now, index: true },
    region: { type: String, default: 'global' }
  },
  { timestamps: false }
);

export const CompetitorPrice = mongoose.model('CompetitorPrice', competitorPriceSchema, 'competitor_prices');
