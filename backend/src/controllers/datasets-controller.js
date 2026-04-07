import { Dataset } from '../models/dataset-model.js';
import { DatasetRecord } from '../models/dataset-record-model.js';
import { asyncHandler } from '../utils/async-handler.js';
import { AppError } from '../utils/app-error.js';
import { sendPaginated, sendSuccess } from '../utils/api.js';
import { buildMeta, getPagination } from '../utils/pagination.js';
import { createJob } from '../services/job-service.js';
import { callAiService } from '../services/ai-client.js';
import { getStorage } from '../storage/index.js';

export const queueDatasetGeneration = asyncHandler(async (req, res) => {
  const job = await createJob({
    organizationId: req.organizationId,
    type: 'dataset_generation',
    payload: req.body,
    createdBy: req.user._id
  });

  return sendSuccess(res, { jobId: String(job._id), status: job.status }, 202);
});

export const createDatasetRecord = asyncHandler(async (req, res) => {
  const dataset = await DatasetRecord.create({
    organizationId: req.organizationId,
    ...req.body,
    createdBy: req.user._id
  });

  return sendSuccess(res, dataset.toObject(), 201);
});

export const listDatasetRecords = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = getPagination(req.query);
  const filter = { organizationId: req.organizationId };

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (req.query.search) {
    const regex = new RegExp(req.query.search, 'i');
    filter.$or = [{ product: regex }, { category: regex }, { event: regex }];
  }

  const [data, total] = await Promise.all([
    DatasetRecord.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    DatasetRecord.countDocuments(filter)
  ]);

  return sendPaginated(res, data, buildMeta(page, limit, total));
});

export const confirmDatasetRecord = asyncHandler(async (req, res) => {
  const dataset = await DatasetRecord.findOneAndUpdate(
    { _id: req.params.id, organizationId: req.organizationId },
    { status: 'confirmed' },
    { new: true }
  ).lean();

  if (!dataset) {
    throw new AppError('Dataset not found', 'NOT_FOUND', 404);
  }

  return sendSuccess(res, dataset);
});

export const deleteDatasetRecord = asyncHandler(async (req, res) => {
  const dataset = await DatasetRecord.findOneAndDelete({ _id: req.params.id, organizationId: req.organizationId }).lean();

  if (!dataset) {
    throw new AppError('Dataset not found', 'NOT_FOUND', 404);
  }

  return sendSuccess(res, { id: req.params.id, deleted: true });
});

export const analyzeDatasetRecords = asyncHandler(async (req, res) => {
  let rows = req.body.rows || [];

  if (rows.length === 0) {
    rows = await DatasetRecord.find({ organizationId: req.organizationId }).sort({ createdAt: -1 }).limit(250).lean();
  }

  const result = await callAiService('/analyze-dataset', {
    rows: rows.map((row) => ({
      product: row.product,
      category: row.category,
      price: row.price,
      stock: row.stock,
      event: row.event,
      sales: row.sales,
      status: row.status
    }))
  });

  return sendSuccess(res, result);
});

export const listGeneratedDatasets = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = getPagination(req.query);
  const [data, total] = await Promise.all([
    Dataset.find({ organizationId: req.organizationId }).sort(sort).skip(skip).limit(limit).lean(),
    Dataset.countDocuments({ organizationId: req.organizationId })
  ]);

  return sendPaginated(res, data, buildMeta(page, limit, total));
});

export const downloadDataset = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findOne({ _id: req.params.id, organizationId: req.organizationId }).lean();

  if (!dataset) {
    throw new AppError('Dataset not found', 'NOT_FOUND', 404);
  }

  const storage = getStorage();
  const absolutePath = storage.resolvePath(dataset.storageKey);
  return res.download(absolutePath, `${dataset.name}.${dataset.format}`);
});
