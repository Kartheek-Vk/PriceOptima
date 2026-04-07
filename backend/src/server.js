import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { createApp } from './app.js';
import { router } from './routes/index.js';
import { ensureDemoData } from './seed/demo-data.js';
import { logger } from './utils/logger.js';

const start = async () => {
  await connectDB();

  if (env.AUTO_SEED) {
    await ensureDemoData();
  }

  const app = createApp(router);

  app.listen(env.PORT, () => {
    logger.info(`Backend listening on port ${env.PORT}`);
  });
};

start().catch((error) => {
  logger.error(error.message);
  process.exit(1);
});
