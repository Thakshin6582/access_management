import { useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import AccountManager from '../features/accounts/AccountManager.jsx';

export default function Admin() {
  const [target, setTarget] = useState('employee');

  return (
    <DashboardLayout title="Welcome to Admin Page">
      <nav className="directory-tabs" aria-label="Manage account details">
        <button type="button" className={target === 'employee' ? 'selected' : ''} aria-pressed={target === 'employee'}
          onClick={() => setTarget('employee')}>Employee Details</button>
        <button type="button" className={target === 'student' ? 'selected' : ''} aria-pressed={target === 'student'}
          onClick={() => setTarget('student')}>Student Details</button>
      </nav>
      <AccountManager key={target} target={target} />
    </DashboardLayout>
  );
}
