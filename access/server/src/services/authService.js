import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { HttpError } from '../utils/HttpError.js';
import { createAdminSignupService } from './adminSignupService.js';
import { createRoleSignupService } from './roleSignupService.js';
import { isRole } from '../utils/roles.js';

// A dummy hash makes unknown-user login take approximately the same work.
const dummyHash = bcrypt.hashSync('not-a-real-account-password', 12);

export async function authenticate(email, password, role) {
  if (!isRole(role)) throw new HttpError(400, 'Select a valid role.');
  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = await bcrypt.compare(password, user?.passwordHash || dummyHash);
  if (!user || !valid || user.role !== role) {
    throw new HttpError(401, 'Invalid email, password, or selected role.');
  }
  return user;
}

export const { signupAvailable, registerAdmin } = createAdminSignupService({
  User,
  hashPassword: (password, rounds) => bcrypt.hash(password, rounds),
});

export const { registerForRole } = createRoleSignupService({
  User,
  hashPassword: (password, rounds) => bcrypt.hash(password, rounds),
  registerAdmin,
});
