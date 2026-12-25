import { randomUUID } from 'node:crypto';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { AppError } from './errors.js';
import { authRouter } from './routes/auth.js';
import { notesRouter } from './routes/notes.js';

export const app = express();

app.disable('x-powered-by');
app.use((req, res, next) => {
  req.requestId = randomUUID();
  res.setHeader('X-Request-Id', req.requestId);
  next();
});
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || env.CORS_ORIGINS.includes(origin));
  },
  credentials: false,
}));
app.use(express.json({ limit: '16kb', strict: true }));
const rateLimitHandler = (_req, _res, next) => next(new AppError(429, 'RATE_LIMITED', 'Too many requests'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false, handler: rateLimitHandler }));

app.get('/health/live', (_req, res) => res.json({ data: { status: 'live' } }));
app.get('/health/ready', (_req, res) => {
  if (mongoose.connection.readyState !== 1) return res.status(503).json({ error: { code: 'NOT_READY', message: 'Service is not ready' } });
  res.json({ data: { status: 'ready' } });
});

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false, handler: rateLimitHandler });
app.use('/api/v1/auth', authLimiter, authRouter);
app.use('/api/v1/notes', notesRouter);

app.use((req, _res, next) => next(new AppError(404, 'ROUTE_NOT_FOUND', `No route for ${req.method} ${req.path}`)));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);

  let mapped = error;
  if (error?.type === 'entity.parse.failed') {
    mapped = new AppError(400, 'INVALID_JSON', 'Request body must be valid JSON');
  } else if (error?.type === 'entity.too.large') {
    mapped = new AppError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  } else if (error?.name === 'ValidationError') {
    mapped = new AppError(400, 'VALIDATION_ERROR', 'Request validation failed');
  } else if (error?.name === 'CastError') {
    mapped = new AppError(400, 'INVALID_IDENTIFIER', 'Resource identifier is invalid');
  } else if (error?.code === 11000) {
    mapped = new AppError(409, 'CONFLICT', 'A resource with these values already exists');
  }

  const status = Number.isInteger(mapped?.status) && mapped.status >= 400 && mapped.status < 600 ? mapped.status : 500;
  const code = typeof mapped?.code === 'string' ? mapped.code : 'INTERNAL_ERROR';
  if (status >= 500) {
    console.error('API request failed', { requestId: req.requestId, name: error?.name ?? 'Error', code: error?.code });
  }
  const response = { error: { code, message: status >= 500 ? 'An unexpected error occurred' : mapped.message } };
  if (status < 500 && Array.isArray(mapped.details)) response.error.details = mapped.details;
  res.status(status).json(response);
});
