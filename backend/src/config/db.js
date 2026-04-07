import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise();
    return mongoose.connection;
  }

  let retries = 0;

  while (retries < 15) {
    try {
      await mongoose.connect(env.MONGO_URI, {
        family: 4,
        serverSelectionTimeoutMS: 5000
      });
      logger.info('MongoDB connected');
      return mongoose.connection;
    } catch (error) {
      retries += 1;
      logger.error(`MongoDB connection attempt ${retries} failed: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 1500 * retries));
    }
  }

  throw new Error('Unable to connect to MongoDB after multiple attempts');
};
