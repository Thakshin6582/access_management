import { ROLES, creatableRole } from './roles.js';
import { HttpError } from './HttpError.js';

// Dashboard management rules: admin manages both directories;
// employees manage only students they themselves created.
export function manageableRoles(actorRole) {
  if (actorRole === ROLES.ADMIN) return [ROLES.EMPLOYEE, ROLES.STUDENT];
  if (actorRole === ROLES.EMPLOYEE) return [ROLES.STUDENT];
  return [];
}

export function accountScope(actor, requestedRole) {
  const target = requestedRole ?? creatableRole(actor.role);

  if (!manageableRoles(actor.role).includes(target)) {
    throw new HttpError(403, 'You do not have permission to manage this account type.');
  }

  if (actor.role === ROLES.EMPLOYEE) {
    if (!actor._id) throw new HttpError(403, 'Missing account identity.');
    return { role: target, createdBy: actor._id };
  }

  return { role: target };
}
