import { z } from 'zod';

export const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/);

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  sort: z.string().optional(),
  search: z.string().optional(),
  category: z.string().optional(),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  isRead: z.enum(['true', 'false']).optional(),
  type: z.string().optional(),
  productId: objectId.optional(),
  rangeDays: z.coerce.number().int().min(1).max(365).optional()
});
