import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const COOKIE_NAME = 'role_session';
const lifetime = 8 * 60 * 60 * 1000;
const options = {
  httpOnly: true,
  secure: env.secureCookie,
  sameSite: 'strict',
  path: '/',
};

export function setSession(res, userId) {
  const token = jwt.sign({}, env.JWT_SECRET, {
    algorithm: 'HS256',
    subject: String(userId),
    issuer: 'role-server',
    audience: 'role-client',
    expiresIn: '8h',
  });
  res.cookie(COOKIE_NAME, token, { ...options, maxAge: lifetime });
}

export function getSession(token) {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ['HS256'],
    issuer: 'role-server',
    audience: 'role-client',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE_NAME, options);
}
