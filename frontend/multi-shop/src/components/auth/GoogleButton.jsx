import { useState } from 'react';

import { GOOGLE_CLIENT_ID } from '../../constant';
import Button from '../ui/Button';

const GIS_SRC = 'https://accounts.google.com/gsi/client';
let gisPromise = null;

function loadGoogleScript() {
  gisPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = GIS_SRC;
    script.async = true;
    script.onload = resolve;
    script.onerror = () => {
      gisPromise = null;
      reject(new Error('Could not load Google sign-in. Check your connection.'));
    };
    document.head.appendChild(script);
  });
  return gisPromise;
}

/**
 * "Continue with Google" (FR-4). Gets a Google access token with Google Identity Services,
 * then calls onToken(token), which posts it to auth/google/.
 */
export default function GoogleButton({ onToken, onError, disabled }) {
  const [busy, setBusy] = useState(false);

  async function start() {
    if (!GOOGLE_CLIENT_ID) {
      onError?.('Google login is not set up yet. Use your email and password.');
      return;
    }
    setBusy(true);
    try {
      await loadGoogleScript();
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'openid email profile',
        callback: async (response) => {
          try {
            if (response.error) throw new Error('Google login was cancelled.');
            await onToken(response.access_token);
          } catch (err) {
            onError?.(err.message);
          } finally {
            setBusy(false);
          }
        },
        error_callback: () => {
          setBusy(false);
          onError?.('Google login was cancelled.');
        },
      });
      client.requestAccessToken();
    } catch (err) {
      setBusy(false);
      onError?.(err.message);
    }
  }

  return (
    <Button variant="secondary" onClick={start} loading={busy} disabled={disabled}>
      {!busy && <span className="google-mark" aria-hidden="true">G</span>}
      Continue with Google
    </Button>
  );
}
