import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env.js';
import { AppError, validationError } from '../errors.js';
import { User } from '../models/user.js';
import { validate } from '../middleware/validate.js';

const router = Router();
const dummyPasswordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 12);
const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(12).refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be at most 72 UTF-8 bytes'),
}).strict();

function issueToken(user) {
  return jwt.sign({ role: user.role }, env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: user.id,
    issuer: 'apiforge-validation',
    audience: 'apiforge-api',
    expiresIn: '15m',
  });
}

router.post('/register', validate(credentialsSchema), async (req, res) => {
  const { email, password } = req.validatedBody;
  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const user = await User.create({ email, passwordHash });
    res.status(201).json({ data: { user: { id: user.id, email: user.email, role: user.role }, accessToken: issueToken(user), tokenType: 'Bearer', expiresIn: 900 } });
  } catch (error) {
    if (error?.code === 11000) throw new AppError(409, 'EMAIL_ALREADY_REGISTERED', 'An account with this email already exists');
    throw error;
  }
});

router.post('/login', validate(credentialsSchema), async (req, res) => {
  const { email, password } = req.validatedBody;
  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = await bcrypt.compare(password, user?.passwordHash ?? dummyPasswordHash);
  if (!user || !valid) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  res.json({ data: { user: { id: user.id, email: user.email, role: user.role }, accessToken: issueToken(user), tokenType: 'Bearer', expiresIn: 900 } });
});

export { router as authRouter, credentialsSchema };
