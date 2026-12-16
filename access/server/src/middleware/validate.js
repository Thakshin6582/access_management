import { HttpError } from '../utils/HttpError.js';

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(new HttpError(400, result.error.issues[0].message));
    }
    req.validated = result.data;
    next();
  };
}
