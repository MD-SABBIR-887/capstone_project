import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { confirmPasswordReset } from '../../api/auth';
import AuthLayout from '../../components/auth/AuthLayout';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import { PASSWORD_MIN_LENGTH, ROUTES } from '../../constant';

/** /reset-password?uid=…&token=… — the link from the reset email. */
export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const uid = params.get('uid') || '';
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [linkError, setLinkError] = useState(uid && token ? '' : 'This reset link is incomplete.');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const found = {};
    if (form.password.length < PASSWORD_MIN_LENGTH) found.password = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
    else if (/^\d+$/.test(form.password)) found.password = 'Use letters too, not only numbers.';
    if (form.confirm !== form.password) found.confirm = 'The two passwords are different.';
    setErrors(found);
    setMessage('');
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await confirmPasswordReset({ uid, token, newPassword: form.password });
      navigate(`${ROUTES.login}?reset=1`, { replace: true });
    } catch (err) {
      const fields = err.fields;
      if (fields.token || fields.uid) setLinkError(fields.token || fields.uid);
      else if (fields.new_password) setErrors({ password: fields.new_password });
      else setMessage(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout panelTitle="Choose a new password and you’re back in.">
      {linkError ? (
        <div className="auth-form">
          <header className="auth-form__head">
            <h1 className="auth-form__title">This link did not work</h1>
            <p className="auth-form__lead">Reset links work once and expire after a few days.</p>
          </header>
          <Alert tone="error">{linkError}</Alert>
          <Link to={ROUTES.forgotPassword} className="btn btn--primary">Get a new link</Link>
          <p className="auth-form__foot"><Link to={ROUTES.login}>Back to log in</Link></p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <header className="auth-form__head">
            <h1 className="auth-form__title">Choose a new password</h1>
            <p className="auth-form__lead">You will use it the next time you log in.</p>
          </header>
          {message && <Alert tone="error">{message}</Alert>}
          <TextField id="reset-password" label="New password" type="password" autoComplete="new-password"
            value={form.password} onChange={update('password')} error={errors.password}
            hint={`At least ${PASSWORD_MIN_LENGTH} characters. Avoid common passwords.`} />
          <TextField id="reset-confirm" label="Type it again" type="password" autoComplete="new-password"
            value={form.confirm} onChange={update('confirm')} error={errors.confirm} />
          <Button type="submit" loading={submitting}>Save new password</Button>
        </form>
      )}
    </AuthLayout>
  );
}
