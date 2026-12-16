import { z } from 'zod';
import { getEmailError, normalizeEmail } from '../utils/credentialPolicy.js';
import { passwordSchema } from './passwordValidator.js';
import { getPasswordConfirmationError } from './passwordRules.js';

export const gmailEmailSchema = z.string().transform(normalizeEmail).superRefine((email, ctx) => {
  const message = getEmailError(email);
  if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, message });
});

export const loginSchema = z.object({
  email: gmailEmailSchema,
  password: passwordSchema,
}).strict();

export const createAccountSchema = z.object({
  name: z.string().trim().min(2, 'Enter at least 2 characters').max(80),
  email: gmailEmailSchema,
  password: passwordSchema,
}).strict();

// Signup confirmation is checked here, not in React.
// Strip confirmation after validation so it never reaches the account service.
export const signupSchema = createAccountSchema.extend({
  confirmPassword: z.string(),
}).strict().superRefine((values, ctx) => {
  const message = getPasswordConfirmationError(values.password, values.confirmPassword);
  if (message) ctx.addIssue({
    code: z.ZodIssueCode.custom,
    path: ['confirmPassword'],
    message,
  });
}).transform(({ confirmPassword, ...credentials }) => credentials);
