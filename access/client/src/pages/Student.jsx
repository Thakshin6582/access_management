import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { detailFields } from '../features/accounts/detailFields.js';

export default function Student() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Welcome to Student Page">
      <section className="panel student-panel">
        <div className="panel-heading"><h2>My Account</h2><p>Your student account details.</p></div>
        <dl className="student-details">
          <div><dt>Full name</dt><dd>{user.name}</dd></div>
          <div><dt>Email address</dt><dd>{user.email}</dd></div>
          <div><dt>Role</dt><dd><span className="table-role">Student</span></dd></div>
          {detailFields.student.map(field => (
            <div key={field.key}><dt>{field.label}</dt><dd>{user.details?.[field.key] || 'Not added'}</dd></div>
          ))}
        </dl>
        <div className="access-note">Student access: View your own dashboard and account details.</div>
      </section>
    </DashboardLayout>
  );
}
