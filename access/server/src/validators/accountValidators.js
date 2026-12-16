import { z } from 'zod';
import { createAccountSchema } from './authValidators.js';

const text = (max = 80) => z.string().trim().max(max).optional();
const phone = z.string().trim().max(20)
  .refine(value => value === '' || /^\+?[0-9][0-9 ()-]{6,19}$/.test(value), 'Enter a valid phone number')
  .optional();

export const employeeDetailsSchema = z.object({
  employeeId: text(40),
  phone,
  department: text(),
  designation: text(),
}).strict();

export const studentDetailsSchema = z.object({
  studentId: text(40),
  phone,
  department: text(),
  course: text(),
  year: text(30),
}).strict();

export function getDetailsSchema(target) {
  return target === 'employee' ? employeeDetailsSchema : studentDetailsSchema;
}

export function dashboardCreateSchema(target) {
  return createAccountSchema.extend({
    details: getDetailsSchema(target).optional().default({}),
  }).strict();
}

export function dashboardUpdateSchema(target) {
  return z.object({
    name: z.string().trim().min(2, 'Enter at least 2 characters').max(80),
    details: getDetailsSchema(target),
  }).strict();
}
