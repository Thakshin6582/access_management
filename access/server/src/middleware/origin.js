import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

// Reject cross-origin browser writes. The client uses a same-origin /api proxy.
export function enforceOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('Origin');
  if (origin && !env.origins.includes(origin)) {
    return next(new HttpError(403, 'Request origin is not allowed.'));
  }
  if (req.get('Sec-Fetch-Site') === 'cross-site') {
    return next(new HttpError(403, 'Cross-site requests are not allowed.'));
  }
  next();
}
