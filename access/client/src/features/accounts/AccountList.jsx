import { useState } from 'react';
import Alert from '../../components/Alert.jsx';
import { roleLabel } from '../../utils/roles.js';
import { detailFields } from './detailFields.js';

export default function AccountList({ target, accounts, loading, error, onRefresh, onEdit }) {
  const [query, setQuery] = useState('');
  const fields = detailFields[target];
  const term = query.trim().toLowerCase();
  const visible = accounts.filter(account => {
    const parts = [account.name, account.email, ...fields.map(field => account.details?.[field.key])];
    return parts.some(value => String(value || '').toLowerCase().includes(term));
  });

  return (
    <section className="panel account-list details-list">
      <div className="panel-heading list-heading">
        <div>
          <h2>{roleLabel[target]} Details</h2>
          <p>{accounts.length} saved {accounts.length === 1 ? 'record' : 'records'}</p>
        </div>
        <button className="secondary-button" type="button" onClick={onRefresh} disabled={loading}>Refresh</button>
      </div>
      <div className="field details-search">
        <label htmlFor="details-search">Search records</label>
        <input id="details-search" type="search" placeholder={'Search ' + target + ' details'} value={query}
          onChange={event => setQuery(event.target.value)} />
      </div>
      <Alert>{error}</Alert>
      {loading ? <p className="empty-state" role="status">Loading records…</p> :
        visible.length === 0 ? (
          <div className="empty-state">
            <strong>{accounts.length ? 'No matching records' : 'No ' + target + ' details saved yet'}</strong>
            <p>{accounts.length ? 'Try a different search.' : 'Use the form to add the first record.'}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="details-table">
              <thead><tr>
                <th>Name / Gmail</th>
                {fields.map(field => <th key={field.key}>{field.label}</th>)}
                <th>Action</th>
              </tr></thead>
              <tbody>
                {visible.map(account => (
                  <tr key={account.id}>
                    <td><div className="account-person">
                      <span className="mini-avatar">{account.name[0].toUpperCase()}</span>
                      <div><strong>{account.name}</strong><small>{account.email}</small></div>
                    </div></td>
                    {fields.map(field => <td key={field.key}>{account.details?.[field.key] || '—'}</td>)}
                    <td><button type="button" className="secondary-button edit-detail" onClick={() => onEdit(account)}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </section>
  );
}
