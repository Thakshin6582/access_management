import { useEffect, useState } from 'react';
import { authApi } from '../api/authApi.js';

// Display-only component: fetches the backend's public rule labels.
// No password is passed to this component or sent while typing.
export default function PasswordRequirements() {
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    authApi.passwordRequirements()
      .then(items => { if (active) setRequirements(items); })
      .catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, []);

  return (
    <div className="password-rules" id="password-rules">
      <span className="password-rules-title">Password requirements</span>
      {loading ? (
        <small role="status">Loading requirements…</small>
      ) : failed ? (
        <small>The server will check your password when you submit.</small>
      ) : (
        <ul>
          {requirements.map(rule => (
            <li key={rule.id}>
              <span aria-hidden="true">•</span>
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
