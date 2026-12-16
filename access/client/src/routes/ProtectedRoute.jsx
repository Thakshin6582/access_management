import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { dashboardPath, roleAuthPath } from '../utils/roles.js';

export default function ProtectedRoute({ role }) {
  const { user } = useAuth();
  if (!user) return <Navigate to={roleAuthPath(role)} replace />;
  if (user.role !== role) return <Navigate to={dashboardPath[user.role] || '/'} replace />;
  return <Outlet />;
}
