import { validationError } from '../errors.js';

export function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req[target]);
    if (!parsed.success) return next(validationError(parsed.error.issues));
    req[`validated${target[0].toUpperCase()}${target.slice(1)}`] = parsed.data;
    next();
  };
}
