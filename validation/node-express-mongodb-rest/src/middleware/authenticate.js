import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../errors.js';

export function authenticate(req, _res, next) {
  const header = req.get('authorization');
  const match = typeof header === 'string' && /^Bearer ([^\s]+)$/i.exec(header);
  if (!match) return next(new AppError(401, 'AUTHENTICATION_REQUIRED', 'Authentication is required'));

  try {
    const payload = jwt.verify(match[1], env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: 'apiforge-validation',
      audience: 'apiforge-api',
    });
    if (typeof payload === 'string' || typeof payload.sub !== 'string' || !['user', 'admin'].includes(payload.role)) {
      throw new Error('Invalid token claims');
    }
    req.auth = { sub: payload.sub, role: payload.role };
    next();
  } catch {
    next(new AppError(401, 'INVALID_TOKEN', 'Authentication is required'));
  }
}

export function requireRole(role) {
  return (req, _res, next) => {
    if (req.auth?.role !== role) {
      return next(new AppError(403, 'FORBIDDEN', 'You are not allowed to perform this action'));
    }
    next();
  };
}
