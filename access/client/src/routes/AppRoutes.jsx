import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import Loading from '../components/Loading.jsx';
import RoleSelection from '../pages/RoleSelection.jsx';
import RoleAuthRoute from './RoleAuthRoute.jsx';
import Admin from '../pages/Admin.jsx';
import Employee from '../pages/Employee.jsx';
import Student from '../pages/Student.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

export default function AppRoutes() {
  const { loading } = useAuth();
  if (loading) return <Loading />;

  return (
    <Routes>
      <Route path="/" element={<RoleSelection />} />
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/signup" element={<Navigate to="/" replace />} />
      <Route path="/:role/login" element={<RoleAuthRoute mode="login" />} />
      <Route path="/:role/signup" element={<RoleAuthRoute mode="signup" />} />
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<Admin />} />
      </Route>
      <Route element={<ProtectedRoute role="employee" />}>
        <Route path="/employee" element={<Employee />} />
      </Route>
      <Route element={<ProtectedRoute role="student" />}>
        <Route path="/student" element={<Student />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
