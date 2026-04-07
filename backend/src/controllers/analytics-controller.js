import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/api.js';
import { getDashboardAnalytics, getTrendAnalytics } from '../services/analytics-service.js';
import { createJob } from '../services/job-service.js';

export const dashboardAnalytics = asyncHandler(async (req, res) => {
  const rangeDays = Number(req.query.rangeDays || 30);
  const data = await getDashboardAnalytics(req.organizationId, rangeDays);
  return sendSuccess(res, data);
});

export const trendAnalytics = asyncHandler(async (req, res) => {
  const rangeDays = Number(req.query.rangeDays || 30);
  const data = await getTrendAnalytics(req.organizationId, rangeDays, req.query.category || null);
  return sendSuccess(res, data);
});

export const queueTrendAnalytics = asyncHandler(async (req, res) => {
  const job = await createJob({
    organizationId: req.organizationId,
    type: 'analytics_trends',
    payload: req.body,
    createdBy: req.user._id
  });

  return sendSuccess(res, { jobId: String(job._id), status: job.status }, 202);
});
