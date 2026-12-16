// All password-policy checks are performed on the server.
// The public requirements response contains labels only, never passwords.
const specialCharacter = /[\x21-\x2F\x3A-\x40\x5B-\x60\x7B-\x7E]/;

const rules = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: password => Array.from(password).length >= 8,
    message: 'Password must contain at least 8 characters.',
  },
  {
    id: 'uppercase',
    label: 'First letter is uppercase (A–Z)',
    test: password => /^[A-Z]/.test(password),
    message: 'Password must start with an uppercase letter (A–Z).',
  },
  {
    id: 'special',
    label: 'At least one special character (e.g. @, #, !)',
    test: password => specialCharacter.test(password),
    message: 'Password must contain at least one special character, such as @, #, or !.',
  },
  {
    id: 'max',
    label: 'No more than 72 UTF-8 bytes',
    test: password => Buffer.byteLength(password, 'utf8') <= 72,
    message: 'Password must not exceed 72 UTF-8 bytes.',
  },
];

export function getPasswordRequirements() {
  return rules.map(({ id, label }) => ({ id, label }));
}

export function getPasswordError(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return 'Enter your password.';
  }
  return rules.find(rule => !rule.test(password))?.message || '';
}

export function getPasswordConfirmationError(password, confirmPassword) {
  return password === confirmPassword ? '' : 'Passwords do not match.';
}
