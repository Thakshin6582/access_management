// Email validation and normalization. Password validation lives only on the server.
const gmailPattern = /^[a-z0-9]+(?:\.[a-z0-9]+)*(?:\+[a-z0-9._-]+)?@gmail\.com$/i;

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export function getEmailError(email) {
  const value = normalizeEmail(email);
  if (!value) return 'Enter your Gmail address.';
  if (value.length > 254 || value.split('@')[0].length > 64 || !gmailPattern.test(value)) {
    return 'Enter a valid email address ending with @gmail.com.';
  }
  return '';
}
