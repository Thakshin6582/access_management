import test from 'node:test';
import assert from 'node:assert/strict';
import * as server from '../src/utils/credentialPolicy.js';
import * as client from '../../client/src/utils/credentialPolicy.js';
import { getPasswordError, getPasswordConfirmationError, getPasswordRequirements } from '../src/validators/passwordRules.js';

const validEmails = [
  'role.admin.demo@gmail.com',
  'Student2026@gmail.com',
  'first.last+demo@gmail.com',
  '  ROLE.USER@GMAIL.COM  ',
];
const invalidEmails = [
  '', 'gmail.com', '@gmail.com', 'a@yahoo.com', 'name@outlook.com',
  'name@gmail.co', 'name@gmail.com.evil', 'first..last@gmail.com',
  '.name@gmail.com', 'name.@gmail.com', 'first last@gmail.com',
  'name@@gmail.com', 'name@gmail.com@outlook.com',
  'name@gmailXcom', 'https://name@gmail.com',
];

test('Gmail addresses pass and are normalized', () => {
  for (const value of validEmails) assert.equal(server.getEmailError(value), '', value);
  assert.equal(server.normalizeEmail('  ROLE.USER@GMAIL.COM  '), 'role.user@gmail.com');
});

test('invalid addresses and non-Gmail domains are rejected', () => {
  for (const value of invalidEmails) assert.notEqual(server.getEmailError(value), '', value);
});

const validPasswords = ['Example@', 'Abcdefg!', 'A123456#', 'Aaaaaaa?', 'RoleAdmin@2026'];
const invalidPasswords = ['', 'Ab@12', 'abcdefg@', '1234567@', '@Abcdefg', 'Abcdefgh', 'A1234567', 'Aaaaaaa ', 'A@@@@@@' + 'é'.repeat(40)];

test('all three requested password rules are enforced', () => {
  for (const value of validPasswords) assert.equal(getPasswordError(value), '', value);
  for (const value of invalidPasswords) assert.notEqual(getPasswordError(value), '', value);
});

test('each failing password rule gives a useful message', () => {
  assert.match(getPasswordError('A@1'), /8 characters/);
  assert.match(getPasswordError('abcdefg!'), /uppercase/);
  assert.match(getPasswordError('Abcdefgh'), /special character/);
  assert.match(getPasswordError('A@' + 'x'.repeat(71)), /72 UTF-8 bytes/);
});

test('frontend and backend email validation agree; client has no password validator', () => {
  for (const value of [...validEmails, ...invalidEmails]) {
    assert.equal(client.getEmailError(value), server.getEmailError(value));
  }
  assert.equal('getPasswordError' in client, false);
  assert.equal('getPasswordChecks' in client, false);
});

test('signup password confirmation is checked by the backend', () => {
  assert.equal(getPasswordConfirmationError('Example@', 'Example@'), '');
  assert.equal(getPasswordConfirmationError('Example@', 'Example!'), 'Passwords do not match.');
});

test('public password requirements expose only labels and IDs', () => {
  const requirements = getPasswordRequirements();
  assert.deepEqual(requirements.map(rule => rule.id), ['length', 'uppercase', 'special', 'max']);
  for (const rule of requirements) {
    assert.deepEqual(Object.keys(rule).sort(), ['id', 'label']);
    assert.equal(typeof rule.label, 'string');
  }
});
