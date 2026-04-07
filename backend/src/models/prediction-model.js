import mongoose from 'mongoose';
import { PREDICTION_TYPES } from '../config/constants.js';

const predictionSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null, index: true },
    type: { type: String, enum: PREDICTION_TYPES, required: true, index: true },
    input: { type: mongoose.Schema.Types.Mixed, required: true },
    output: { type: mongoose.Schema.Types.Mixed, required: true },
    confidence: { type: Number, default: null },
    modelVersion: { type: String, required: true },
    inputSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    latencyMs: { type: Number, required: true },
    reasoning: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

predictionSchema.index({ organizationId: 1, type: 1, createdAt: -1 });

export const Prediction = mongoose.model('Prediction', predictionSchema);
