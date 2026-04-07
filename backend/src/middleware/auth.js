import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/user-model.js';
import { AppError } from '../utils/app-error.js';

export const authMiddleware = async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return next(new AppError('Authentication required', 'AUTH_REQUIRED', 401));
  }

  try {
    const token = header.replace('Bearer ', '');
    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(payload.sub).lean();

    if (!user) {
      throw new AppError('User not found', 'AUTH_REQUIRED', 401);
    }

    req.user = user;
    req.organizationId = String(user.organizationId);
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError('Invalid token', 'INVALID_TOKEN', 401));
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new AppError('Insufficient permissions', 'FORBIDDEN', 403));
  }

  return next();
};
