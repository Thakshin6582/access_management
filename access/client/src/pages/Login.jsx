import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { errorMessage } from '../api/http.js';
import { dashboardPath, roleAuthPath, roleLabel } from '../utils/roles.js';
import { getEmailError, normalizeEmail } from '../utils/credentialPolicy.js';

export default function Login({ role }) {
  const { login, startupError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const label = roleLabel[role];
  const [email, setEmail] = useState(location.state?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    const validationError = getEmailError(email);
    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    try {
      const current = await login(role, { email: normalizeEmail(email), password });
      navigate(dashboardPath[current.role], { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Unable to sign in.'));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>{label} Login</h2>
      <p className="muted auth-description">Sign in with your registered {role} account.</p>
      <Alert>{error || startupError}</Alert>
      <Alert type="success">{!error && location.state?.message}</Alert>
      <div className="field">
        <label htmlFor="login-email">Gmail address</label>
        <input id="login-email" type="email" autoComplete="username" placeholder="you@gmail.com"
          value={email} onChange={event => setEmail(event.target.value)}
          maxLength={254} required disabled={busy} />
      </div>
      <div className="field">
        <label htmlFor="login-password">Password</label>
        <PasswordInput id="login-password" value={password} onChange={event => setPassword(event.target.value)}
          autoComplete="current-password" disabled={busy} />
      </div>
      <button type="submit" className="primary-button full" disabled={busy}>
        {busy ? 'Signing in…' : 'Login as ' + label}
      </button>
      <p className="login-footnote">New {role}? <Link to={roleAuthPath(role, 'signup')}>Sign Up</Link></p>
    </form>
  );
}
