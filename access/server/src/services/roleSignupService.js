import { HttpError } from '../utils/HttpError.js';
import { ROLES, isRole } from '../utils/roles.js';

export function createRoleSignupService({ User, hashPassword, registerAdmin }) {
  async function registerForRole(role, input) {
    if (!isRole(role)) throw new HttpError(400, 'Select a valid role.');

    // Keep the existing single-admin, first-registration policy.
    if (role === ROLES.ADMIN) return registerAdmin(input);

    const passwordHash = await hashPassword(input.password, 12);
    return User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role,
      createdBy: null, // Self-registered rather than created by another user.
    });
  }

  return { registerForRole };
}
