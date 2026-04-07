import mongoose from 'mongoose';

const integerValidator = {
  validator: Number.isInteger,
  message: '{PATH} must be an integer'
};

const datasetRecordSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    product: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, validate: integerValidator },
    event: { type: String, default: 'Normal Day', trim: true },
    sales: { type: Number, required: true, min: 0, validate: integerValidator },
    status: { type: String, enum: ['pending', 'confirmed'], default: 'pending', index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

datasetRecordSchema.index({ organizationId: 1, createdAt: -1 });
datasetRecordSchema.index({ organizationId: 1, category: 1, status: 1 });

export const DatasetRecord = mongoose.model('DatasetRecord', datasetRecordSchema);
