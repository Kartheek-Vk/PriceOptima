import { env } from '../config/env.js';
import { LocalStorageDriver } from './local-storage.js';

let storageInstance;

export const getStorage = () => {
  if (!storageInstance) {
    storageInstance = new LocalStorageDriver(env.LOCAL_STORAGE_PATH);
  }

  return storageInstance;
};
