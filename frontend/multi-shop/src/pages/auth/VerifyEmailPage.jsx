import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { verifyEmail } from '../../api/auth';
import AuthLayout from '../../components/auth/AuthLayout';
import ResendVerification from '../../components/auth/ResendVerification';
import Alert from '../../components/ui/Alert';
import { ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';

/** /verify-email?key=… — the link from the verification email. */
export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const key = params.get('key') || '';
  const { user, refreshUser } = useAuth();
  const [state, setState] = useState(key ? 'checking' : 'no-key'); // checking | done | failed | no-key
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (!key || started.current) return; // StrictMode runs effects twice in development
    started.current = true;
    verifyEmail(key)
      .then(() => {
        setState('done');
        refreshUser();
      })
      .catch((err) => {
        setError(err.fields.key || err.message);
        setState('failed');
      });
  }, [key, refreshUser]);

  return (
    <AuthLayout panelTitle="One step and your account is ready.">
      <div className="auth-form" aria-live="polite">
        {state === 'checking' && (
          <>
            <div className="auth-icon" aria-hidden="true"><span className="btn__spinner btn__spinner--large" /></div>
            <header className="auth-form__head">
              <h1 className="auth-form__title">Confirming your email…</h1>
              <p className="auth-form__lead">This takes a second.</p>
            </header>
          </>
        )}

        {state === 'done' && (
          <>
            <div className="auth-icon auth-icon--success" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
            </div>
            <header className="auth-form__head">
              <h1 className="auth-form__title">Email confirmed</h1>
              <p className="auth-form__lead">Your account is ready.</p>
            </header>
            {user
              ? <Link to={ROUTES.home} className="btn btn--primary">Start shopping</Link>
              : <Link to={ROUTES.login} className="btn btn--primary">Log in</Link>}
          </>
        )}

        {state === 'failed' && (
          <>
            <header className="auth-form__head">
              <h1 className="auth-form__title">This link did not work</h1>
              <p className="auth-form__lead">Links expire after 3 days. Ask for a new one below.</p>
            </header>
            <Alert tone="error">{error}</Alert>
            <ResendVerification email={user?.email || ''} />
          </>
        )}

        {state === 'no-key' && (
          <>
            <header className="auth-form__head">
              <h1 className="auth-form__title">Confirm your email</h1>
              <p className="auth-form__lead">Open the link in the email we sent you. Can’t find it? Check spam, or get a new one.</p>
            </header>
            <ResendVerification email={user?.email || ''} />
          </>
        )}

        <p className="auth-form__foot"><Link to={ROUTES.login}>Back to log in</Link></p>
      </div>
    </AuthLayout>
  );
}
