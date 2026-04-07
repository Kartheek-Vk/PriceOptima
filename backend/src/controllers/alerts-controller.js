import { Alert } from '../models/alert-model.js';
import { asyncHandler } from '../utils/async-handler.js';
import { AppError } from '../utils/app-error.js';
import { sendPaginated, sendSuccess } from '../utils/api.js';
import { buildMeta, getPagination } from '../utils/pagination.js';
import { createJob } from '../services/job-service.js';

export const listAlerts = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = getPagination(req.query);
  const filter = { organizationId: req.organizationId };

  if (req.query.severity) {
    filter.severity = req.query.severity;
  }

  if (req.query.isRead !== undefined) {
    filter.isRead = req.query.isRead === 'true';
  }

  const [data, total] = await Promise.all([
    Alert.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Alert.countDocuments(filter)
  ]);

  return sendPaginated(res, data, buildMeta(page, limit, total));
});

export const markAlertRead = asyncHandler(async (req, res) => {
  const alert = await Alert.findOneAndUpdate(
    { _id: req.params.id, organizationId: req.organizationId },
    { $set: { isRead: true } },
    { new: true }
  ).lean();

  if (!alert) {
    throw new AppError('Alert not found', 'NOT_FOUND', 404);
  }

  return sendSuccess(res, alert);
});

export const queueAlertScan = asyncHandler(async (req, res) => {
  const job = await createJob({
    organizationId: req.organizationId,
    type: 'alerts_scan',
    payload: { source: 'manual' },
    createdBy: req.user._id
  });

  return sendSuccess(res, { jobId: String(job._id), status: job.status }, 202);
});
