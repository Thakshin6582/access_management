import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

dotenv.config({
  path: fileURLToPath(new URL('../../.env', import.meta.url)),
});

const schema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGO_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  APP_ORIGINS: z.string().default('http://localhost:5173'),
  COOKIE_SECURE: z.enum(['true', 'false']).default('false'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const fields = parsed.error.issues.map(issue => issue.path.join('.')).join(', ');
  throw new Error('Invalid server/.env settings: ' + fields);
}

export const env = {
  ...parsed.data,
  origins: parsed.data.APP_ORIGINS.split(',').map(origin => origin.trim()).filter(Boolean),
  secureCookie: parsed.data.COOKIE_SECURE === 'true',
};
