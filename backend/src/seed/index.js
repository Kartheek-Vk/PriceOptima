import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { resetAndSeedDemoData } from './demo-data.js';
import { logger } from '../utils/logger.js';

const main = async () => {
  await connectDB();
  const { organization, user } = await resetAndSeedDemoData();

  logger.info(`Seed completed for ${organization.name}`);
  logger.info(`Login: ${user.email} / ${env.SEED_PASSWORD}`);
  process.exit(0);
};

main().catch((error) => {
  logger.error(error.message);
  process.exit(1);
});
