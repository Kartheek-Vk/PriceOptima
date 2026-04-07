import mongoose from 'mongoose';
import { JOB_STATUSES, JOB_TYPES } from '../config/constants.js';

const jobSchema = new mongoose.Schema(
  {
    organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    type: { type: String, enum: JOB_TYPES, required: true, index: true },
    status: { type: String, enum: JOB_STATUSES, default: 'PENDING', index: true },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    result: { type: mongoose.Schema.Types.Mixed, default: null },
    error: { type: String, default: null },
    progress: { type: Number, default: 0 },
    attempts: { type: Number, default: 0 },
    lockedAt: { type: Date, default: null },
    lockedBy: { type: String, default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

jobSchema.index({ status: 1, createdAt: 1 });

export const Job = mongoose.model('Job', jobSchema);
