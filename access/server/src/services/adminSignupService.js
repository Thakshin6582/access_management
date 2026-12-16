import { HttpError } from '../utils/HttpError.js';
import { ROLES } from '../utils/roles.js';

// Dependencies are provided by authService. This also makes the policy testable
// without a live database or bcrypt.
export function createAdminSignupService({ User, hashPassword }) {
  const signupAvailable = async () => !await User.exists({ role: ROLES.ADMIN });

  async function registerAdmin(input) {
    if (!await signupAvailable()) {
      throw new HttpError(409, 'An administrator is already registered. Please sign in.');
    }

    const passwordHash = await hashPassword(input.password, 12);
    try {
      return await User.create({
        name: input.name,
        email: input.email,
        passwordHash,
        role: ROLES.ADMIN,
        createdBy: null,
      });
    } catch (error) {
      // A partial unique MongoDB index on role prevents a second admin even
      // when two initial signup requests arrive at the same time.
      if (error.code === 11000 && !await signupAvailable()) {
        throw new HttpError(409, 'An administrator is already registered. Please sign in.');
      }
      throw error;
    }
  }

  return { signupAvailable, registerAdmin };
}
