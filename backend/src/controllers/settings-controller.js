import { asyncHandler } from '../utils/async-handler.js';
import { sendSuccess } from '../utils/api.js';
import { getSettingsMap, updateSettingsMap } from '../services/settings-service.js';

export const getSettings = asyncHandler(async (req, res) => {
  const settings = await getSettingsMap(req.organizationId);
  return sendSuccess(res, settings);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await updateSettingsMap(req.organizationId, req.body);
  return sendSuccess(res, settings);
});
