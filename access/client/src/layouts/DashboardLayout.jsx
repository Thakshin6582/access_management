import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import Alert from '../components/Alert.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { errorMessage } from '../api/http.js';
import { roleLabel } from '../utils/roles.js';

export default function DashboardLayout({ title, children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    setError('');
    try {
      await logout();
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Logout failed. Please try again.'));
      setBusy(false);
    }
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <Brand />
        <nav aria-label="Dashboard navigation">
          <span className="nav-heading">Workspace</span>
          <div className="nav-active" aria-current="page">
            <span className="nav-symbol" aria-hidden="true">▦</span> Dashboard
          </div>
        </nav>
        <div className="sidebar-profile">
          <div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div>
          <div className="profile-text"><strong>{user.name}</strong><span>{roleLabel[user.role]}</span></div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb">{roleLabel[user.role]} / Dashboard</div>
          <button className="secondary-button" type="button" onClick={handleLogout} disabled={busy}>
            {busy ? 'Signing out…' : 'Log out'}
          </button>
        </header>
        <main className="dashboard-main">
          <Alert>{error}</Alert>
          <section className="welcome">
            <div>
              <span className="role-chip">{roleLabel[user.role]}</span>
              <h1>{title}</h1>
              <p>Signed in as {user.name}.</p>
            </div>
            <div className="welcome-initial" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</div>
          </section>
          {children}
        </main>
      </div>
    </div>
  );
}
