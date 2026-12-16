import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdminSignupService } from '../src/services/adminSignupService.js';

function fixture() {
  const users = [];
  const User = {
    exists: async filter => users.some(user => user.role === filter.role),
    create: async input => {
      if (users.some(user => user.role === 'admin')) {
        const error = new Error('duplicate admin');
        error.code = 11000;
        throw error;
      }
      users.push(input);
      return input;
    },
  };
  const calls = [];
  const service = createAdminSignupService({
    User,
    hashPassword: async (password, rounds) => {
      calls.push({ password, rounds });
      return 'mock-hash';
    },
  });
  return { ...service, users, calls };
}

const input = {
  name: 'Example Admin',
  email: 'role.admin.demo@gmail.com',
  password: 'RoleAdmin@2026',
};

test('admin registration is open in an empty database, then closes after signup', async () => {
  const service = fixture();
  assert.equal(await service.signupAvailable(), true);
  const admin = await service.registerAdmin(input);
  assert.equal(admin.role, 'admin');
  assert.equal(admin.email, input.email);
  assert.equal(admin.passwordHash, 'mock-hash');
  assert.ok(!Object.hasOwn(admin, 'password'));
  assert.deepEqual(service.calls, [{ password: input.password, rounds: 12 }]);
  assert.equal(await service.signupAvailable(), false);
});

test('another admin cannot register after the first signup', async () => {
  const service = fixture();
  await service.registerAdmin(input);
  await assert.rejects(
    service.registerAdmin({ ...input, email: 'other.admin.demo@gmail.com' }),
    error => error.status === 409,
  );
  assert.equal(service.users.length, 1);
});

test('concurrent registrations handle a duplicate index without creating another admin', async () => {
  const service = fixture();
  const results = await Promise.allSettled([
    service.registerAdmin(input),
    service.registerAdmin({ ...input, email: 'other.admin.demo@gmail.com' }),
  ]);
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1);
  assert.equal(results.find(result => result.status === 'rejected').reason.status, 409);
  assert.equal(service.users.length, 1);
});
