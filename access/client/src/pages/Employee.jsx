import DashboardLayout from '../layouts/DashboardLayout.jsx';
import AccountManager from '../features/accounts/AccountManager.jsx';

export default function Employee() {
  return (
    <DashboardLayout title="Welcome to Employee Page">
      <AccountManager target="student" />
    </DashboardLayout>
  );
}
