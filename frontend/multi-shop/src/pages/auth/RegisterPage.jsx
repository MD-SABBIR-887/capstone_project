import { useState } from 'react';
import { Link } from 'react-router-dom';

import { register } from '../../api/auth';
import AuthLayout from '../../components/auth/AuthLayout';
import ResendVerification from '../../components/auth/ResendVerification';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import { PASSWORD_MIN_LENGTH, ROUTES } from '../../constant';

const PANEL = {
  panelTitle: 'Open an account in under a minute.',
  points: ['Check out faster with saved addresses', 'See every order and its tracking', 'Join membership for lower prices'],
};

// Server field names -> form field names
const FIELD_MAP = { first_name: 'firstName', last_name: 'lastName', email: 'email', password: 'password' };

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const found = {};
    if (!form.firstName.trim()) found.firstName = 'Enter your first name.';
    if (!form.email.trim()) found.email = 'Enter your email.';
    if (form.password.length < PASSWORD_MIN_LENGTH) found.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
    else if (/^\d+$/.test(form.password)) found.password = 'Use letters too, not only numbers.';
    setErrors(found);
    setMessage('');
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const data = await register({ ...form, email: form.email.trim(), firstName: form.firstName.trim(), lastName: form.lastName.trim() });
      setSentTo(data.email);
    } catch (err) {
      const fields = {};
      Object.entries(err.fields).forEach(([key, text]) => { fields[FIELD_MAP[key] || key] = text; });
      setErrors(fields);
      setMessage(Object.keys(fields).length ? '' : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (sentTo) {
    return (
      <AuthLayout {...PANEL}>
        <div className="auth-form">
          <div className="auth-icon auth-icon--success" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18v12H3zM3 6l9 7 9-7" /></svg>
          </div>
          <header className="auth-form__head">
            <h1 className="auth-form__title">Check your email</h1>
            <p className="auth-form__lead">
              We sent a link to <strong>{sentTo}</strong>. Open it to confirm your account. The link works for 3 days.
            </p>
          </header>
          <ResendVerification email={sentTo} />
          <p className="auth-form__foot">Already confirmed? <Link to={ROUTES.login}>Log in</Link></p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout {...PANEL}>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <header className="auth-form__head">
          <h1 className="auth-form__title">Create account</h1>
          <p className="auth-form__lead">Already have one? <Link to={ROUTES.login}>Log in</Link></p>
        </header>

        {message && <Alert tone="error">{message}</Alert>}

        <div className="auth-form__row">
          <TextField id="reg-first" label="First name" autoComplete="given-name"
            value={form.firstName} onChange={update('firstName')} error={errors.firstName} />
          <TextField id="reg-last" label="Last name" autoComplete="family-name"
            value={form.lastName} onChange={update('lastName')} error={errors.lastName} />
        </div>
        <TextField id="reg-email" label="Email" type="email" autoComplete="email"
          value={form.email} onChange={update('email')} error={errors.email} />
        <TextField id="reg-password" label="Password" type="password" autoComplete="new-password"
          value={form.password} onChange={update('password')} error={errors.password}
          hint={`At least ${PASSWORD_MIN_LENGTH} characters. Avoid common passwords and your name.`} />

        <Button type="submit" loading={submitting}>Create account</Button>
        <p className="auth-form__foot">We will send you an email to confirm your address.</p>
      </form>
    </AuthLayout>
  );
}
