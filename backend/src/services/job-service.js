import { Job } from '../models/job-model.js';

export const createJob = ({ organizationId, type, payload, createdBy }) =>
  Job.create({ organizationId, type, payload, createdBy });

export const getJobForOrganization = (jobId, organizationId) => Job.findOne({ _id: jobId, organizationId }).lean();

export const claimNextJob = (workerId) =>
  Job.findOneAndUpdate(
    { status: 'PENDING' },
    {
      $set: {
        status: 'PROCESSING',
        lockedAt: new Date(),
        lockedBy: workerId,
        startedAt: new Date()
      },
      $inc: { attempts: 1 }
    },
    { new: true, sort: { createdAt: 1 } }
  );

export const updateJobProgress = (jobId, progress) =>
  Job.updateOne({ _id: jobId }, { $set: { progress } });

export const completeJob = (jobId, result) =>
  Job.updateOne(
    { _id: jobId },
    {
      $set: {
        status: 'COMPLETED',
        progress: 100,
        result,
        completedAt: new Date()
      }
    }
  );

export const failJob = (jobId, error) =>
  Job.updateOne(
    { _id: jobId },
    {
      $set: {
        status: 'FAILED',
        error,
        completedAt: new Date()
      }
    }
  );
