import { Organization } from '../models/organization-model.js';
import { User } from '../models/user-model.js';
import { asyncHandler } from '../utils/async-handler.js';
import { AppError } from '../utils/app-error.js';
import { sendSuccess } from '../utils/api.js';
import {
  comparePassword,
  createResetToken,
  registerOrganizationAdmin,
  resetPassword,
  signToken
} from '../services/auth-service.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, organizationName } = req.body;
  const { organization, user } = await registerOrganizationAdmin({ name, email, password, organizationName });

  return sendSuccess(
    res,
    {
      token: signToken(user),
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        organizationId: String(organization._id)
      },
      organization
    },
    201
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).lean();

  if (!user || !(await comparePassword(password, user.passwordHash))) {
    throw new AppError('Invalid email or password', 'INVALID_CREDENTIALS', 401);
  }

  const organization = await Organization.findById(user.organizationId).lean();

  return sendSuccess(res, {
    token: signToken(user),
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: String(user.organizationId)
    },
    organization
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const token = await createResetToken(req.body.email);

  return sendSuccess(res, {
    message: 'If the account exists, a reset token has been generated.',
    resetToken: token
  });
});

export const resetPasswordHandler = asyncHandler(async (req, res) => {
  const user = await resetPassword(req.body);

  return sendSuccess(res, {
    message: 'Password updated successfully',
    user: {
      id: String(user._id),
      email: user.email
    }
  });
});

export const me = asyncHandler(async (req, res) => {
  const organization = await Organization.findById(req.user.organizationId).lean();

  return sendSuccess(res, {
    user: {
      id: String(req.user._id),
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      organizationId: String(req.user.organizationId)
    },
    organization
  });
});
