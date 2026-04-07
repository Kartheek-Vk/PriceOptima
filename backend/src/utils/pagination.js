import { env } from '../config/env.js';

export const getPagination = (query = {}) => {
  const page = Number(query.page || 1);
  const limit = Math.min(Number(query.limit || env.DEFAULT_PAGE_LIMIT), 100);
  const sort = query.sort || '-createdAt';
  const skip = (page - 1) * limit;

  return { page, limit, sort, skip };
};

export const buildMeta = (page, limit, total) => ({ page, limit, total });
