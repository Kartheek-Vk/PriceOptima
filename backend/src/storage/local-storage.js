import fs from 'node:fs/promises';
import path from 'node:path';

export class LocalStorageDriver {
  constructor(basePath) {
    this.basePath = basePath;
  }

  async ensureBasePath() {
    await fs.mkdir(this.basePath, { recursive: true });
  }

  async saveText(storageKey, content) {
    await this.ensureBasePath();

    const fullPath = this.resolvePath(storageKey);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, content, 'utf8');

    return { storageKey };
  }

  resolvePath(storageKey) {
    const resolved = path.resolve(this.basePath, storageKey);
    const normalizedBase = path.resolve(this.basePath);

    if (!resolved.startsWith(normalizedBase)) {
      throw new Error('Invalid storage key');
    }

    return resolved;
  }
}
