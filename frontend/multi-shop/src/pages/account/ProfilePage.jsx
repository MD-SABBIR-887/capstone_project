import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { changePassword, updateMe } from '../../api/account';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import { PASSWORD_MIN_LENGTH, PHONE_PATTERN, ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';

function DetailsForm({ user, onSaved }) {
  const [form, setForm] = useState({ first_name: user.first_name, last_name: user.last_name, phone: user.phone || '' });
  const [avatar, setAvatar] = useState(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ tone: '', text: '' });
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => (avatar ? URL.createObjectURL(avatar) : user.avatar), [avatar, user.avatar]);
  useEffect(() => () => { if (avatar) URL.revokeObjectURL(preview); }, [avatar, preview]);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((x) => ({ ...x, [field]: undefined }));
  };

  async function save(e) {
    e.preventDefault();
    const found = {};
    if (form.phone && !PHONE_PATTERN.test(form.phone.trim())) found.phone = 'Enter a Bangladeshi mobile number, e.g. 01712345678.';
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setStatus({ tone: '', text: '' });
    try {
      await updateMe({ ...form, phone: form.phone.trim(), ...(avatar ? { avatar } : {}) });
      await onSaved();
      setAvatar(null);
      setStatus({ tone: 'success', text: 'Your details are saved.' });
    } catch (err) {
      setErrors(err.fields);
      setStatus({ tone: 'error', text: Object.keys(err.fields).length ? 'Please check the fields marked below.' : err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={save} noValidate>
      <h2 className="panel__title">Your details</h2>
      {status.text && <Alert tone={status.tone}>{status.text}</Alert>}
      <div className="avatar-field">
        <span className="avatar-field__img">{preview ? <img src={preview} alt="Profile" /> : (user.first_name || user.email)[0].toUpperCase()}</span>
        <label htmlFor="pf-avatar" className="btn btn--secondary btn--small">Change photo</label>
        <input id="pf-avatar" type="file" accept="image/*" className="visually-hidden" onChange={(e) => setAvatar(e.target.files?.[0] || null)} />
        {errors.avatar && <p className="field__error">{errors.avatar}</p>}
      </div>
      <div className="form-grid">
        <TextField id="pf-first" label="First name" autoComplete="given-name" value={form.first_name} onChange={update('first_name')} error={errors.first_name} />
        <TextField id="pf-last" label="Last name" autoComplete="family-name" value={form.last_name} onChange={update('last_name')} error={errors.last_name} />
      </div>
      <TextField id="pf-phone" label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel" placeholder="01712345678"
        value={form.phone} onChange={update('phone')} error={errors.phone} />
      <div className="field">
        <span className="field__label">Email</span>
        <p className="readonly">{user.email} {user.email_verified ? <span className="status status--success">Verified</span> : <span className="status status--member">Not verified</span>}</p>
        {!user.email_verified && <Link to={ROUTES.verifyEmail} className="field__action">Send the confirmation email again</Link>}
      </div>
      <Button type="submit" loading={busy} className="panel__submit">Save details</Button>
    </form>
  );
}

function PasswordForm() {
  const [form, setForm] = useState({ old: '', next: '', again: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ tone: '', text: '' });
  const [busy, setBusy] = useState(false);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((x) => ({ ...x, [field]: undefined }));
  };

  async function save(e) {
    e.preventDefault();
    const found = {};
    if (!form.old) found.old = 'Enter your current password.';
    if (form.next.length < PASSWORD_MIN_LENGTH) found.next = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
    if (form.again !== form.next) found.again = 'The two new passwords are different.';
    setErrors(found);
    setStatus({ tone: '', text: '' });
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await changePassword(form.old, form.next);
      setForm({ old: '', next: '', again: '' });
      setStatus({ tone: 'success', text: 'Password changed. Use the new one next time you log in.' });
    } catch (err) {
      setErrors({ old: err.fields.old_password, next: err.fields.new_password });
      if (!err.fields.old_password && !err.fields.new_password) setStatus({ tone: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={save} noValidate>
      <h2 className="panel__title">Change password</h2>
      {status.text && <Alert tone={status.tone}>{status.text}</Alert>}
      <TextField id="pw-old" label="Current password" type="password" autoComplete="current-password" value={form.old} onChange={update('old')} error={errors.old} />
      <TextField id="pw-new" label="New password" type="password" autoComplete="new-password" value={form.next} onChange={update('next')} error={errors.next}
        hint={`At least ${PASSWORD_MIN_LENGTH} characters. Avoid common passwords.`} />
      <TextField id="pw-again" label="New password again" type="password" autoComplete="new-password" value={form.again} onChange={update('again')} error={errors.again} />
      <Button type="submit" variant="secondary" loading={busy} className="panel__submit">Change password</Button>
      <p className="muted">Forgot it? <Link to={ROUTES.forgotPassword}>Reset it by email</Link>.</p>
    </form>
  );
}

/** /account — profile (GET/PATCH auth/me/) and password (auth/password-change/). */
export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  return (
    <>
      <h1 className="page-title page-title--account">Profile & password</h1>
      <div className="panel-grid">
        <DetailsForm key={user.id} user={user} onSaved={refreshUser} />
        <PasswordForm />
      </div>
    </>
  );
}
