export const ROLES = Object.freeze({
  ADMIN: 'admin',
  EMPLOYEE: 'employee',
  STUDENT: 'student',
});

export function creatableRole(role) {
  switch (role) {
    case ROLES.ADMIN: return ROLES.EMPLOYEE;
    case ROLES.EMPLOYEE: return ROLES.STUDENT;
    default: return null;
  }
}

export function isRole(role) {
  return Object.values(ROLES).includes(role);
}
