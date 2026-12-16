import test from 'node:test';
import assert from 'node:assert/strict';
import { createRoleSignupService } from '../src/services/roleSignupService.js';

const input = { name: 'Example User', email: 'example.user@gmail.com', password: 'Example@123' };

function fixture() {
  const users = [];
  const adminCalls = [];
  const service = createRoleSignupService({
    User: { create: async data => { users.push(data); return data; } },
    hashPassword: async () => 'mock-hash',
    registerAdmin: async credentials => {
      adminCalls.push(credentials);
      return { role: 'admin' };
    },
  });
  return { ...service, users, adminCalls };
}

test('admin signup delegates to existing first-admin policy', async () => {
  const service = fixture();
  assert.equal((await service.registerForRole('admin', input)).role, 'admin');
  assert.deepEqual(service.adminCalls, [input]);
  assert.equal(service.users.length, 0);
});

test('employee and student can self-register with their selected role', async () => {
  const service = fixture();
  for (const role of ['employee', 'student']) {
    const registered = await service.registerForRole(role, { ...input, role: 'admin', createdBy: 'other' });
    assert.equal(registered.role, role);
    assert.equal(registered.createdBy, null);
    assert.equal(registered.passwordHash, 'mock-hash');
    assert.ok(!Object.hasOwn(registered, 'password'));
  }
});

test('unsupported role signup is rejected', async () => {
  const service = fixture();
  await assert.rejects(service.registerForRole('owner', input), error => error.status === 400);
  assert.equal(service.users.length, 0);
});
