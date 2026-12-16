import { Link, NavLink } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import { roleLabel, roleDetails, roleAuthPath } from '../utils/roles.js';

export default function RoleAuthLayout({ role, children }) {
  return (
    <main className="login-layout">
      <section className="login-info auth-role-info">
        <Brand />
        <div className="login-intro">
          <span className="role-option-symbol auth-role-symbol" aria-hidden="true">{roleLabel[role][0]}</span>
          <h1>{roleLabel[role]} access</h1>
          <p>{roleDetails[role]}</p>
          <Link className="back-role-link" to="/">← Choose another role</Link>
        </div>
      </section>
      <section className="login-panel">
        <div className="login-form role-auth-form">
          <Link className="auth-back" to="/">← All roles</Link>
          <nav className="auth-tabs" aria-label={roleLabel[role] + ' authentication'}>
            <NavLink to={roleAuthPath(role, 'login')}>Login</NavLink>
            <NavLink to={roleAuthPath(role, 'signup')}>Sign Up</NavLink>
          </nav>
          {children}
        </div>
      </section>
    </main>
  );
}
