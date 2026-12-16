import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { COOKIE_NAME, getSession } from '../utils/session.js';

export async function requireAuth(req, res, next) {
  let subject;
  try {
    subject = getSession(req.cookies[COOKIE_NAME]).sub;
  } catch {
    throw new HttpError(401, 'Please log in to continue.');
  }
  if (!mongoose.isValidObjectId(subject)) {
    throw new HttpError(401, 'Invalid session. Please log in again.');
  }
  const user = await User.findById(subject);
  if (!user) throw new HttpError(401, 'Account no longer exists.');
  req.user = user;
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new HttpError(403, 'You do not have permission for this action.'));
    }
    next();
  };
}
