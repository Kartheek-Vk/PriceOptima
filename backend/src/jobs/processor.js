import { logger } from '../utils/logger.js';
import { scanAlertsForOrganization } from '../services/alert-service.js';
import { getTrendAnalytics } from '../services/analytics-service.js';
import { runDatasetJob } from '../services/dataset-service.js';
import { completeJob, failJob, updateJobProgress } from '../services/job-service.js';

export const processJob = async (job) => {
  try {
    let result;
    await updateJobProgress(job._id, 20);

    if (job.type === 'dataset_generation') {
      result = await runDatasetJob(job);
    } else if (job.type === 'analytics_trends') {
      const rangeDays = Number(job.payload.rangeDays || 180);
      result = { series: await getTrendAnalytics(job.organizationId, rangeDays, job.payload.category || null) };
    } else if (job.type === 'alerts_scan') {
      result = await scanAlertsForOrganization(job.organizationId);
    } else {
      throw new Error(`Unsupported job type: ${job.type}`);
    }

    await completeJob(job._id, result);
  } catch (error) {
    logger.error(`Job ${job._id} failed: ${error.message}`);
    await failJob(job._id, error.message);
  }
};
