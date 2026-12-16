import test from 'node:test';
import assert from 'node:assert/strict';
import { accountScope, manageableRoles } from '../src/utils/accountPermissions.js';

test('admin can manage all employees and all students', () => {
  const admin = { role: 'admin', _id: 'admin-id' };
  assert.deepEqual(manageableRoles(admin.role), ['employee', 'student']);
  assert.deepEqual(accountScope(admin, 'employee'), { role: 'employee' });
  assert.deepEqual(accountScope(admin, 'student'), { role: 'student' });
  assert.deepEqual(accountScope(admin), { role: 'employee' });
});

test('employee scope permits only personally created students', () => {
  const employee = { role: 'employee', _id: 'employee-id' };
  assert.deepEqual(accountScope(employee, 'student'), { role: 'student', createdBy: 'employee-id' });
  assert.throws(() => accountScope(employee, 'employee'), err => err.status === 403);
  assert.throws(() => accountScope({ role: 'employee' }, 'student'), err => err.status === 403);
});

test('student and unknown roles cannot manage directories', () => {
  for (const role of ['student', 'admin-fake', undefined]) {
    for (const target of ['employee', 'student', 'admin']) {
      assert.throws(() => accountScope({ role, _id: 'fake-id' }, target), err => err.status === 403);
    }
  }
});

test('admin cannot use a directory to create or modify another administrator', () => {
  assert.throws(() => accountScope({ role: 'admin', _id: 'admin-id' }, 'admin'), err => err.status === 403);
});
