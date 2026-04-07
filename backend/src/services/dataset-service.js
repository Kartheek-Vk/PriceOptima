import path from 'node:path';
import { Dataset } from '../models/dataset-model.js';
import { getStorage } from '../storage/index.js';
import { callAiService } from './ai-client.js';

export const runDatasetJob = async (job) => {
  const { name, rowCount = 500 } = job.payload;
  const aiResponse = await callAiService('/dataset/generate', {
    rowCount,
    organizationId: String(job.organizationId),
    datasetName: name
  });

  const storage = getStorage();
  const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const storageKey = path.join(String(job.organizationId), `${Date.now()}-${safeName}.csv`);
  await storage.saveText(storageKey, aiResponse.csv);

  const dataset = await Dataset.create({
    organizationId: job.organizationId,
    name,
    rowCount: aiResponse.rowCount,
    storageKey,
    mimeType: 'text/csv',
    format: 'csv',
    status: 'READY',
    createdBy: job.createdBy
  });

  return {
    datasetId: String(dataset._id),
    storageKey,
    rowCount: dataset.rowCount
  };
};
