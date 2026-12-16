export const dashboardPath = {
  admin: '/admin',
  employee: '/employee',
  student: '/student',
};

export const roleLabel = {
  admin: 'Admin',
  employee: 'Employee',
  student: 'Student',
};

export const roleDetails = {
  admin: 'Manage and create employee accounts.',
  employee: 'Create and manage your student accounts.',
  student: 'View your personal student dashboard.',
};

export const availableRoles = Object.keys(dashboardPath);

export function isRole(role) {
  return Object.hasOwn(dashboardPath, role);
}

export function roleAuthPath(role, action = 'login') {
  if (!isRole(role) || !['login', 'signup'].includes(action)) return '/';
  return '/' + role + '/' + action;
}
