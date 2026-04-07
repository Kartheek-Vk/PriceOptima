import mongoose from 'mongoose';

const datasetSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    name: { type: String, required: true, trim: true },
    rowCount: { type: Number, required: true, min: 1 },
    storageKey: { type: String, required: true },
    mimeType: { type: String, default: 'text/csv' },
    format: { type: String, default: 'csv' },
    status: { type: String, enum: ['READY', 'FAILED'], default: 'READY' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

datasetSchema.index({ organizationId: 1, createdAt: -1 });

export const Dataset = mongoose.model('Dataset', datasetSchema);
