import test from 'node:test';
import assert from 'node:assert/strict';
import { availableRoles, roleAuthPath, isRole, dashboardPath } from '../../client/src/utils/roles.js';

test('role chooser contains exactly admin, employee, and student', () => {
  assert.deepEqual(availableRoles, ['admin', 'employee', 'student']);
});

test('every role has distinct login, signup, and dashboard routes', () => {
  for (const role of availableRoles) {
    assert.equal(roleAuthPath(role, 'login'), '/' + role + '/login');
    assert.equal(roleAuthPath(role, 'signup'), '/' + role + '/signup');
    assert.equal(dashboardPath[role], '/' + role);
  }
});

test('invalid roles and invalid actions return to the chooser', () => {
  for (const role of ['owner', '__proto__', 'constructor', null, undefined]) {
    assert.equal(isRole(role), false);
    assert.equal(roleAuthPath(role), '/');
  }
  assert.equal(roleAuthPath('admin', 'unknown'), '/');
});
