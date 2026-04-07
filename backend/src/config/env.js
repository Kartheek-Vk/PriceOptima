import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

dotenv.config({ path: path.resolve(backendRoot, '.env') });

const runtimeEnv = {
  ...process.env,
  MONGO_URI: process.env.MONGO_URI || process.env.MONGODB_URI
};

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(5000),
  MONGO_URI: z.string().default('mongodb://127.0.0.1:27017/priceoptima'),
  MONGODB_URI: z.string().optional(),
  JWT_SECRET: z.string().min(8).default('replace-with-a-secure-secret'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  AI_SERVICE_URL: z.string().url().default('http://localhost:8000'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  STORAGE_DRIVER: z.enum(['local']).default('local'),
  LOCAL_STORAGE_PATH: z.string().default('../data/storage/generated'),
  JOB_POLL_INTERVAL_MS: z.coerce.number().default(3000),
  ALERT_SCAN_CRON: z.string().default('*/10 * * * *'),
  DEFAULT_PAGE_LIMIT: z.coerce.number().default(10),
  SEED_PASSWORD: z.string().default('Password123!'),
  AUTO_SEED: z.string().default('false')
});

const parsed = envSchema.safeParse(runtimeEnv);

if (!parsed.success) {
  throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
}

const { MONGODB_URI: _mongodbUri, ...values } = parsed.data;

export const env = {
  ...values,
  AUTO_SEED: ['1', 'true', 'yes'].includes(values.AUTO_SEED.toLowerCase()),
  LOCAL_STORAGE_PATH: path.resolve(backendRoot, values.LOCAL_STORAGE_PATH)
};
