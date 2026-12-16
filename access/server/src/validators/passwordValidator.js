import { z } from 'zod';
import { getPasswordError } from './passwordRules.js';

// Reused by login and every account-creation endpoint.
export const passwordSchema = z.string().superRefine((password, ctx) => {
  const message = getPasswordError(password);

  if (message) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message });
  }
});
