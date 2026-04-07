import { DEFAULT_SETTINGS } from '../config/constants.js';
import { Setting } from '../models/setting-model.js';

export const getSettingsMap = async (organizationId) => {
  const settings = await Setting.find({ organizationId }).lean();
  const map = { ...DEFAULT_SETTINGS };

  for (const setting of settings) {
    map[setting.key] = setting.value;
  }

  return map;
};

export const updateSettingsMap = async (organizationId, values) => {
  const updates = Object.entries(values).map(([key, value]) => ({
    updateOne: {
      filter: { organizationId, key },
      update: { $set: { value } },
      upsert: true
    }
  }));

  if (updates.length > 0) {
    await Setting.bulkWrite(updates);
  }

  return getSettingsMap(organizationId);
};
