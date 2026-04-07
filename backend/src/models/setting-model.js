import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    key: { type: String, required: true, trim: true },
    value: { type: mongoose.Schema.Types.Mixed, required: true }
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

settingSchema.index({ organizationId: 1, key: 1 }, { unique: true });

export const Setting = mongoose.model('Setting', settingSchema);
