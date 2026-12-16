import { authenticate, registerForRole, signupAvailable } from '../services/authService.js';
import { publicUser } from '../models/User.js';
import { clearSession, setSession } from '../utils/session.js';
import { getPasswordRequirements } from '../validators/passwordRules.js';
import { ROLES } from '../utils/roles.js';

export async function login(req, res) {
  const { email, password } = req.validated;
  const user = await authenticate(email, password, req.params.role);
  setSession(res, user._id);
  res.json({ user: publicUser(user) });
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export function logout(req, res) {
  clearSession(res);
  res.json({ message: 'Logged out successfully.' });
}

export async function signupStatus(req, res) {
  res.json({ available: req.params.role === ROLES.ADMIN ? await signupAvailable() : true });
}

export async function signup(req, res) {
  await registerForRole(req.params.role, req.validated);
  // Registration does not create a session. The user must log in separately.
  res.status(201).json({ message: 'Account created. Please sign in.' });
}

// The UI can display the policy, but performs no password rule checks.
export function passwordRequirements(req, res) {
  res.json({ requirements: getPasswordRequirements() });
}
