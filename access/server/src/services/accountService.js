import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User, publicUser } from '../models/User.js';
import { accountScope } from '../utils/accountPermissions.js';
import { HttpError } from '../utils/HttpError.js';

export async function createAccount(actor, input, target) {
  const scope = accountScope(actor, target);
  const passwordHash = await bcrypt.hash(input.password, 12);

  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: scope.role, // determined by server-side permission checks
    details: input.details || {},
    createdBy: actor._id,
  });
  return publicUser(user);
}

export async function listAccounts(actor, target) {
  const users = await User.find(accountScope(actor, target)).sort({ createdAt: -1 });
  return users.map(publicUser);
}

export async function updateAccountDetails(actor, target, id, input) {
  const scope = accountScope(actor, target);

  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, 'Invalid account ID.');
  }

  // A scoped atomic update prevents one employee from editing another
  // employee's students, and doesn't allow changing credentials or roles.
  const user = await User.findOneAndUpdate(
    { ...scope, _id: id },
    { $set: { name: input.name, details: input.details } },
    { new: true, runValidators: true },
  );

  if (!user) throw new HttpError(404, 'Account not found or not accessible.');
  return publicUser(user);
}
