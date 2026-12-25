import { useState } from 'react';
import { Link } from 'react-router-dom';

import { requestPasswordReset } from '../../api/auth';
import AuthLayout from '../../components/auth/AuthLayout';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import { ROUTES } from '../../constant';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');
    if (!email.trim()) {
      setError('Enter the email you use to log in.');
      return;
    }
    setSubmitting(true);
    try {
      await requestPasswordReset(email.trim());
      setSentTo(email.trim());
    } catch (err) {
      setError(err.fields.email || '');
      if (!err.fields.email) setMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout panelTitle="Locked out? It happens. Let’s get you back in.">
      {sentTo ? (
        <div className="auth-form">
          <div className="auth-icon auth-icon--success" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18v12H3zM3 6l9 7 9-7" /></svg>
          </div>
          <header className="auth-form__head">
            <h1 className="auth-form__title">Check your email</h1>
            <p className="auth-form__lead">
              If an account uses <strong>{sentTo}</strong>, we sent it a link to choose a new password.
            </p>
          </header>
          <Button variant="secondary" onClick={() => setSentTo('')}>Use a different email</Button>
          <p className="auth-form__foot"><Link to={ROUTES.login}>Back to log in</Link></p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <header className="auth-form__head">
            <h1 className="auth-form__title">Forgot password</h1>
            <p className="auth-form__lead">Enter your email and we will send you a link to choose a new password.</p>
          </header>
          {message && <Alert tone="error">{message}</Alert>}
          <TextField id="forgot-email" label="Email" type="email" autoComplete="email"
            value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} error={error} />
          <Button type="submit" loading={submitting}>Send reset link</Button>
          <p className="auth-form__foot">Remembered it? <Link to={ROUTES.login}>Log in</Link></p>
        </form>
      )}
    </AuthLayout>
  );
}
