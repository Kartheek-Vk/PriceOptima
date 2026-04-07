import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { forgotPassword, login, me, register, resetPasswordHandler } from '../../controllers/auth-controller.js';

const router = Router();

router.post(
  '/register',
  validate({
    body: z.object({
      name: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(8),
      organizationName: z.string().min(2)
    }),
    query: z.object({}),
    params: z.object({})
  }),
  register
);

router.post(
  '/login',
  validate({
    body: z.object({ email: z.string().email(), password: z.string().min(8) }),
    query: z.object({}),
    params: z.object({})
  }),
  login
);

router.post(
  '/forgot-password',
  validate({
    body: z.object({ email: z.string().email() }),
    query: z.object({}),
    params: z.object({})
  }),
  forgotPassword
);

router.post(
  '/reset-password',
  validate({
    body: z.object({ token: z.string().min(10), password: z.string().min(8) }),
    query: z.object({}),
    params: z.object({})
  }),
  resetPasswordHandler
);

router.get('/me', authMiddleware, me);

export default router;
