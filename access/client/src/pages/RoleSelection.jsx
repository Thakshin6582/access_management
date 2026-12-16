import { useState } from 'react';
import { Link } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import Alert from '../components/Alert.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { errorMessage } from '../api/http.js';
import { availableRoles, roleLabel, roleDetails, roleAuthPath, dashboardPath } from '../utils/roles.js';

export default function RoleSelection() {
  const { user, logout, startupError } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function switchAccount() {
    setBusy(true);
    setError('');
    try {
      await logout();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="role-selection">
      <header className="selection-header"><Brand /></header>
      <section className="selection-content">
        <h1>Choose your role</h1>
        <p>Select your workspace to sign up or log in.</p>
        <Alert>{error || startupError}</Alert>
        {user && (
          <div className="session-notice">
            <div>Signed in as <strong>{user.name}</strong> ({roleLabel[user.role]}).</div>
            <div className="session-actions">
              <Link className="secondary-button" to={dashboardPath[user.role]}>Open dashboard</Link>
              <button className="primary-button" type="button" onClick={switchAccount} disabled={busy}>
                {busy ? 'Signing out…' : 'Log out to switch roles'}
              </button>
            </div>
          </div>
        )}
        <div className="role-selection-grid">
          {availableRoles.map(role => (
            <Link className={'role-option role-option-' + role} key={role} to={roleAuthPath(role)}>
              <span className="role-option-symbol" aria-hidden="true">{roleLabel[role][0]}</span>
              <h2>{roleLabel[role]}</h2>
              <p>{roleDetails[role]}</p>
              <span className="role-option-action">Continue <span aria-hidden="true">→</span></span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
