import { useState } from 'react';
import PasswordInput from '../../components/PasswordInput.jsx';
import Alert from '../../components/Alert.jsx';
import PasswordRequirements from '../../components/PasswordRequirements.jsx';
import { getEmailError, normalizeEmail } from '../../utils/credentialPolicy.js';
import { accountApi } from '../../api/accountApi.js';
import { errorMessage } from '../../api/http.js';
import { detailFields, initialDetails } from './detailFields.js';

export default function AccountForm({ target, editing, onSaved, onCancel }) {
  const label = target.charAt(0).toUpperCase() + target.slice(1);
  const [values, setValues] = useState(() => ({
    name: editing?.name || '',
    email: editing?.email || '',
    password: '',
    details: initialDetails(target, editing?.details),
  }));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = field => event => {
    setValues(previous => ({ ...previous, [field]: event.target.value }));
    setError('');
  };

  const changeDetail = field => event => {
    setValues(previous => ({
      ...previous,
      details: { ...previous.details, [field]: event.target.value },
    }));
    setError('');
  };

  async function submit(event) {
    event.preventDefault();
    setError('');
    const validationError = values.name.trim().length < 2
      ? 'Enter a name with at least 2 characters.'
      : editing ? '' : getEmailError(values.email);

    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    try {
      const details = {
        name: values.name.trim(),
        details: Object.fromEntries(Object.entries(values.details).map(([key, value]) => [key, value.trim()])),
      };
      const account = editing
        ? await accountApi.updateDetails(target, editing.id, details)
        : await accountApi.create(target, { ...details, email: normalizeEmail(values.email), password: values.password });

      onSaved(account, editing ? label + ' details updated.' : label + ' account and details saved.');
      if (!editing) setValues({ name: '', email: '', password: '', details: initialDetails(target) });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel details-form-panel" id="details-form">
      <div className="panel-heading">
        <h2>{editing ? 'Edit ' + label + ' Details' : 'Add ' + label + ' Details'}</h2>
        <p>{editing ? 'Update the profile without changing login credentials.' : 'Create a login account and save its profile in MongoDB.'}</p>
      </div>
      <form className="account-form" onSubmit={submit} noValidate>
        <Alert>{error}</Alert>
        <div className="detail-form-grid">
          <div className="field">
            <label htmlFor="account-name">Full name</label>
            <input id="account-name" value={values.name} onChange={change('name')} placeholder="Enter full name"
              required minLength={2} maxLength={80} disabled={busy} />
          </div>
          <div className="field">
            <label htmlFor="account-email">Gmail address</label>
            <input id="account-email" type="email" value={values.email} onChange={change('email')} placeholder="name@gmail.com"
              required maxLength={254} disabled={busy || Boolean(editing)} />
            <small className="muted">{editing ? 'Login email cannot be changed here.' : 'Must end in @gmail.com.'}</small>
          </div>
          {detailFields[target].map(field => (
            <div className="field" key={field.key}>
              <label htmlFor={'detail-' + field.key}>{field.label} <span className="optional-label">(optional)</span></label>
              <input id={'detail-' + field.key} type={field.type || 'text'} value={values.details[field.key]}
                onChange={changeDetail(field.key)} placeholder={field.placeholder}
                maxLength={field.maxLength} disabled={busy} />
            </div>
          ))}
          {!editing && (
            <div className="field password-detail-field">
              <label htmlFor="account-password">Login password</label>
              <PasswordInput id="account-password" value={values.password} onChange={change('password')}
                autoComplete="new-password" ariaDescribedBy="password-rules" disabled={busy} />
              <PasswordRequirements />
            </div>
          )}
        </div>
        <div className="detail-form-actions">
          {editing && <button type="button" className="secondary-button" onClick={onCancel} disabled={busy}>Cancel</button>}
          <button className="primary-button" type="submit" disabled={busy}>
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Save ' + label}
          </button>
        </div>
      </form>
    </section>
  );
}
