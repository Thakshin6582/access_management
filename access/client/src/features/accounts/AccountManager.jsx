import { useCallback, useEffect, useRef, useState } from 'react';
import AccountForm from './AccountForm.jsx';
import AccountList from './AccountList.jsx';
import Alert from '../../components/Alert.jsx';
import { accountApi } from '../../api/accountApi.js';
import { errorMessage } from '../../api/http.js';

export default function AccountManager({ target }) {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(null);
  const request = useRef(0);
  const formRef = useRef(null);

  const refresh = useCallback(async () => {
    const id = ++request.current;
    setLoading(true);
    setError('');
    try {
      const users = await accountApi.list(target);
      if (id === request.current) setAccounts(users);
    } catch (err) {
      if (id === request.current) setError(errorMessage(err));
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, [target]);

  useEffect(() => {
    refresh();
    return () => { request.current++; };
  }, [refresh]);

  function onSaved(account, message) {
    setAccounts(previous => [account, ...previous.filter(user => user.id !== account.id)]);
    setSuccess(message);
    setEditing(null);
    refresh();
  }

  function startEdit(account) {
    setSuccess('');
    setEditing(account);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="details-manager">
      <Alert type="success">{success}</Alert>
      <div ref={formRef}>
        <AccountForm key={editing?.id || 'new-' + target} target={target} editing={editing} onSaved={onSaved}
          onCancel={() => setEditing(null)} />
      </div>
      <AccountList target={target} accounts={accounts} loading={loading} error={error} onRefresh={refresh} onEdit={startEdit} />
    </div>
  );
}
