import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    plan: { type: String, default: 'starter' }
  },
  { timestamps: true }
);

export const Organization = mongoose.model('Organization', organizationSchema);
