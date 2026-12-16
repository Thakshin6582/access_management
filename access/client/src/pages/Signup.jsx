import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert.jsx';
import PasswordInput from '../components/PasswordInput.jsx';
import PasswordRequirements from '../components/PasswordRequirements.jsx';
import { authApi } from '../api/authApi.js';
import { errorMessage } from '../api/http.js';
import { roleAuthPath, roleLabel } from '../utils/roles.js';
import { getEmailError, normalizeEmail } from '../utils/credentialPolicy.js';

const empty = { name: '', email: '', password: '', confirmPassword: '' };

export default function Signup({ role }) {
  const navigate = useNavigate();
  const label = roleLabel[role];
  const [values, setValues] = useState(empty);
  const [available, setAvailable] = useState(null);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    authApi.signupStatus(role)
      .then(value => { if (active) setAvailable(value); })
      .catch(err => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [role]);

  const change = field => event => {
    setValues(previous => ({ ...previous, [field]: event.target.value }));
    setError('');
  };

  async function submit(event) {
    event.preventDefault();
    setError('');
    const validationError = values.name.trim().length < 2
      ? 'Enter a name with at least 2 characters.'
      : getEmailError(values.email);
    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    try {
      const email = normalizeEmail(values.email);
      await authApi.signup(role, {
        name: values.name.trim(),
        email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      navigate(roleAuthPath(role, 'login'), {
        replace: true,
        state: { email, message: label + ' account created successfully. Please log in.' },
      });
    } catch (err) {
      setError(errorMessage(err, 'Unable to create account.'));
      if (role === 'admin' && err.response?.status === 409) {
        try { setAvailable(await authApi.signupStatus(role)); } catch { /* retain original error */ }
      }
      setBusy(false);
    }
  }

  return (
    <>
      <h2>{label} Sign Up</h2>
      <p className="muted auth-description">Create your {role} account using Gmail.</p>
      <Alert>{error}</Alert>
      {checking ? (
        <p role="status" className="muted">Checking registration availability…</p>
      ) : available === false ? (
        <>
          <Alert type="success">An admin account already exists in this database.</Alert>
          <p className="muted signup-closed-note">
            Sign in with the existing admin account. To create a new first admin for a
            separate practice project, configure a fresh database in server/.env.
          </p>
          <Link className="primary-button role-action-link full" to={roleAuthPath(role)}>Go to Login</Link>
        </>
      ) : (
        <form onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="signup-name">Full name</label>
            <input id="signup-name" value={values.name} onChange={change('name')} autoComplete="name"
              placeholder="Enter your full name" minLength={2} maxLength={80} required disabled={busy} />
          </div>
          <div className="field">
            <label htmlFor="signup-email">Gmail address</label>
            <input id="signup-email" type="email" value={values.email} onChange={change('email')}
              autoComplete="email" placeholder="you@gmail.com" maxLength={254} required disabled={busy} />
          </div>
          <div className="field">
            <label htmlFor="signup-password">Password</label>
            <PasswordInput id="signup-password" value={values.password} onChange={change('password')}
              autoComplete="new-password" ariaDescribedBy="password-rules" disabled={busy} />
            <PasswordRequirements />
          </div>
          <div className="field">
            <label htmlFor="signup-confirm">Confirm password</label>
            <PasswordInput id="signup-confirm" value={values.confirmPassword} onChange={change('confirmPassword')}
              autoComplete="new-password" disabled={busy} />
          </div>
          <button className="primary-button full" type="submit" disabled={busy}>
            {busy ? 'Creating account…' : 'Sign Up as ' + label}
          </button>
        </form>
      )}
      <p className="login-footnote">Already registered? <Link to={roleAuthPath(role)}>Login</Link></p>
    </>
  );
}
