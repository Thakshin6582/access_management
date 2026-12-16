import test from 'node:test';
import assert from 'node:assert/strict';
import { creatableRole, ROLES } from '../src/utils/roles.js';

test('legacy default admin directory is employees', () => {
  assert.equal(creatableRole(ROLES.ADMIN), ROLES.EMPLOYEE);
});

test('legacy default employee directory is students', () => {
  assert.equal(creatableRole(ROLES.EMPLOYEE), ROLES.STUDENT);
});

test('student cannot create any account', () => {
  assert.equal(creatableRole(ROLES.STUDENT), null);
});

test('unknown and missing roles cannot create accounts', () => {
  for (const role of [undefined, null, 'superadmin', 'Admin', '__proto__']) {
    assert.equal(creatableRole(role), null);
  }
});
