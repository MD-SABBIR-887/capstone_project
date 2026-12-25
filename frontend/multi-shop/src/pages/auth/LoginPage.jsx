import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import AuthLayout from '../../components/auth/AuthLayout';
import GoogleButton from '../../components/auth/GoogleButton';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import TextField from '../../components/ui/TextField';
import { BRAND, ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';

/** Only same-site paths, so ?next= cannot send people to another website. */
function safeNext(value) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : ROUTES.home;
}

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    const found = {};
    if (!form.email.trim()) found.email = 'Enter your email.';
    if (!form.password) found.password = 'Enter your password.';
    setErrors(found);
    setMessage('');
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await login(form.email.trim(), form.password);
      navigate(safeNext(params.get('next')), { replace: true });
    } catch (err) {
      if (err.status === 401) setMessage('Wrong email or password. Check them and try again.');
      else if (err.status === 429) setMessage('Too many attempts. Wait a minute and try again.');
      else {
        setErrors(err.fields);
        setMessage(Object.keys(err.fields).length ? '' : err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle(token) {
    await loginWithGoogle(token);
    navigate(safeNext(params.get('next')), { replace: true });
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <header className="auth-form__head">
          <h1 className="auth-form__title">Log in</h1>
          <p className="auth-form__lead">
            New to {BRAND.name}? <Link to={ROUTES.register}>Create an account</Link>
          </p>
        </header>

        {params.get('reset') === '1' && <Alert tone="success">Password changed. Log in with your new password.</Alert>}
        {message && <Alert tone="error">{message}</Alert>}

        <GoogleButton onToken={handleGoogle} onError={setMessage} disabled={submitting} />
        <div className="divider"><span>or with email</span></div>

        <TextField
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />
        <TextField
          id="login-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          labelAction={<Link to={ROUTES.forgotPassword} className="field__action">Forgot password?</Link>}
        />

        <Button type="submit" loading={submitting}>Log in</Button>
        <p className="auth-form__foot">
          Ordered as a guest? <Link to={ROUTES.track}>Track your order</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
