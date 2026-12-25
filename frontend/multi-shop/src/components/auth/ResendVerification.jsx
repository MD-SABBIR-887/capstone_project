import { useState } from 'react';

import { resendVerification } from '../../api/auth';
import { useCooldown } from '../../hooks/useCooldown';
import Alert from '../ui/Alert';
import Button from '../ui/Button';
import TextField from '../ui/TextField';

const COOLDOWN_SECONDS = 60;

/** Sends the verification email again. With `email` set it is one button; without, it asks for the email. */
export default function ResendVerification({ email: knownEmail = '' }) {
  const [email, setEmail] = useState(knownEmail);
  const [status, setStatus] = useState({ tone: '', text: '' });
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useCooldown();

  async function send(e) {
    e?.preventDefault();
    if (!email.trim()) {
      setStatus({ tone: 'error', text: 'Enter the email you signed up with.' });
      return;
    }
    setSending(true);
    try {
      await resendVerification(email.trim());
      setStatus({ tone: 'success', text: `If ${email.trim()} needs verifying, a new link is on its way.` });
      setCooldown(COOLDOWN_SECONDS);
    } catch (err) {
      setStatus({ tone: 'error', text: err.message });
    } finally {
      setSending(false);
    }
  }

  const label = cooldown > 0 ? `Send again in ${cooldown}s` : 'Send the email again';

  return (
    <form className="auth-form__stack" onSubmit={send} noValidate>
      {status.text && <Alert tone={status.tone}>{status.text}</Alert>}
      {!knownEmail && (
        <TextField id="resend-email" label="Email" type="email" autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} />
      )}
      <Button type="submit" variant="secondary" loading={sending} disabled={cooldown > 0}>{label}</Button>
    </form>
  );
}
