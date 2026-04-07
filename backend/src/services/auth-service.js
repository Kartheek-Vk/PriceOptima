import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { DEFAULT_SETTINGS } from '../config/constants.js';
import { Organization } from '../models/organization-model.js';
import { Setting } from '../models/setting-model.js';
import { User } from '../models/user-model.js';
import { AppError } from '../utils/app-error.js';
import { slugify } from '../utils/slugify.js';

export const hashPassword = (password) => bcrypt.hash(password, 10);

export const comparePassword = (password, passwordHash) => bcrypt.compare(password, passwordHash);

export const signToken = (user) =>
  jwt.sign(
    {
      sub: String(user._id),
      organizationId: String(user.organizationId),
      role: user.role,
      email: user.email
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

export const ensureDefaultSettings = async (organizationId) => {
  const writes = Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({
    updateOne: {
      filter: { organizationId, key },
      update: { $setOnInsert: { value } },
      upsert: true
    }
  }));

  if (writes.length > 0) {
    await Setting.bulkWrite(writes);
  }
};

export const registerOrganizationAdmin = async ({ name, email, password, organizationName }) => {
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError('Email is already registered', 'EMAIL_EXISTS', 409);
  }

  const organizationBaseSlug = slugify(organizationName);
  const organizationSlug = `${organizationBaseSlug}-${crypto.randomBytes(3).toString('hex')}`;
  const organization = await Organization.create({ name: organizationName, slug: organizationSlug, plan: 'pro' });

  const passwordHash = await hashPassword(password);
  const user = await User.create({
    organizationId: organization._id,
    name,
    email,
    passwordHash,
    role: 'ADMIN'
  });

  await ensureDefaultSettings(organization._id);

  return { organization, user };
};

export const createResetToken = async (email) => {
  const user = await User.findOne({ email });

  if (!user) {
    return null;
  }

  const token = crypto.randomBytes(24).toString('hex');
  user.resetToken = token;
  user.resetTokenExpiresAt = new Date(Date.now() + 1000 * 60 * 30);
  await user.save();

  return token;
};

export const resetPassword = async ({ token, password }) => {
  const user = await User.findOne({
    resetToken: token,
    resetTokenExpiresAt: { $gt: new Date() }
  });

  if (!user) {
    throw new AppError('Reset token is invalid or expired', 'INVALID_RESET_TOKEN', 400);
  }

  user.passwordHash = await hashPassword(password);
  user.resetToken = null;
  user.resetTokenExpiresAt = null;
  await user.save();

  return user;
};
