import { asyncHandler } from '../utils/async-handler.js';
import { AppError } from '../utils/app-error.js';
import { sendSuccess } from '../utils/api.js';
import { getJobForOrganization } from '../services/job-service.js';

export const getJob = asyncHandler(async (req, res) => {
  const job = await getJobForOrganization(req.params.id, req.organizationId);

  if (!job) {
    throw new AppError('Job not found', 'NOT_FOUND', 404);
  }

  return sendSuccess(res, job);
});
