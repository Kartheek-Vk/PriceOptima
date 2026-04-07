import mongoose from 'mongoose';
import { ALERT_SEVERITIES, ALERT_TYPES } from '../config/constants.js';

const alertSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null, index: true },
    type: { type: String, enum: ALERT_TYPES, required: true, index: true },
    severity: { type: String, enum: ALERT_SEVERITIES, required: true, index: true },
    message: { type: String, required: true, trim: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    dedupeKey: { type: String, required: true, index: true },
    escalationCount: { type: Number, default: 0 },
    isRead: { type: Boolean, default: false, index: true },
    lastTriggeredAt: { type: Date, default: Date.now },
    createdBy: { type: String, default: 'SYSTEM' }
  },
  { timestamps: true }
);

alertSchema.index({ organizationId: 1, dedupeKey: 1, isRead: 1 });

export const Alert = mongoose.model('Alert', alertSchema);
