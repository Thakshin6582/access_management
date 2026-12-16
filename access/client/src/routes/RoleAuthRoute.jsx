import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import RoleAuthLayout from '../layouts/RoleAuthLayout.jsx';
import Login from '../pages/Login.jsx';
import Signup from '../pages/Signup.jsx';
import { dashboardPath, isRole, roleLabel } from '../utils/roles.js';

export default function RoleAuthRoute({ mode }) {
  const { role } = useParams();
  const { user } = useAuth();

  if (!isRole(role)) return <Navigate to="/" replace />;
  if (user?.role === role) return <Navigate to={dashboardPath[role]} replace />;

  return (
    <RoleAuthLayout role={role}>
      {user ? (
        <>
          <h2>Switch accounts</h2>
          <p className="muted">You are signed in as {roleLabel[user.role]}. Log out before signing in as {roleLabel[role]}.</p>
          <Link className="primary-button role-action-link" to="/">Return to role selection</Link>
        </>
      ) : mode === 'signup' ? (
        <Signup key={role + '-signup'} role={role} />
      ) : (
        <Login key={role + '-login'} role={role} />
      )}
    </RoleAuthLayout>
  );
}
