import cron from 'node-cron';
import { randomUUID } from 'node:crypto';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Job } from '../models/job-model.js';
import { Organization } from '../models/organization-model.js';
import { claimNextJob, createJob } from '../services/job-service.js';
import { processJob } from './processor.js';
import { logger } from '../utils/logger.js';

const workerId = `worker-${randomUUID()}`;
let active = false;

const processQueue = async () => {
  if (active) {
    return;
  }

  active = true;

  try {
    const job = await claimNextJob(workerId);

    if (job) {
      await processJob(job);
    }
  } finally {
    active = false;
  }
};

const enqueueScheduledAlertScans = async () => {
  const organizations = await Organization.find({}).lean();

  for (const organization of organizations) {
    const existing = await Job.findOne({
      organizationId: organization._id,
      type: 'alerts_scan',
      status: { $in: ['PENDING', 'PROCESSING'] }
    }).lean();

    if (!existing) {
      await createJob({
        organizationId: organization._id,
        type: 'alerts_scan',
        payload: { source: 'scheduler' },
        createdBy: null
      });
    }
  }
};

const start = async () => {
  await connectDB();
  cron.schedule(env.ALERT_SCAN_CRON, () => {
    enqueueScheduledAlertScans().catch((error) => logger.error(error.message));
  });

  setInterval(() => {
    processQueue().catch((error) => logger.error(error.message));
  }, env.JOB_POLL_INTERVAL_MS);

  await enqueueScheduledAlertScans();
  await processQueue();
  logger.info(`Worker started: ${workerId}`);
};

start().catch((error) => {
  logger.error(error.message);
  process.exit(1);
});
