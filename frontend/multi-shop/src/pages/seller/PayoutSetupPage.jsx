import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { getStripeStatus, startStripeOnboarding } from '../../api/vendor';
import { useSeller } from '../../components/seller/useSeller';
import { EmptyState, ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import { useApi } from '../../hooks/useApi';

/** /vendor/payouts — connect a Stripe Express account to receive money (FR-7). Stripe sends people back here. */
export default function PayoutSetupPage() {
  const { approved, reloadStore } = useSeller();
  const [params] = useSearchParams();
  const { data, error, loading, reload } = useApi(() => (approved ? getStripeStatus() : null), [approved]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  if (!approved) return <EmptyState icon="bank" title="Payout setup opens after approval">You can connect your account once your store is approved.</EmptyState>;

  async function connect() {
    setBusy(true);
    setMessage('');
    try {
      const { url } = await startStripeOnboarding();
      window.location.assign(url);
    } catch (err) {
      setMessage(err.status === 503 ? 'Payouts are not set up on this site yet. Please try again later.' : err.message);
      setBusy(false);
    }
  }

  const connected = Boolean(data?.stripe_account_id);
  const ready = data?.payouts_enabled;

  return (
    <>
      <h1 className="page-title page-title--account">Payout setup</h1>
      {params.get('done') && !ready && !loading && <Alert tone="info">Thanks. Stripe is checking your details; this can take a few minutes. Refresh this page to see the result.</Alert>}
      {message && <Alert tone="error">{message}</Alert>}
      {loading && <div className="skeleton skeleton--card" />}
      {error && error.status !== 503 && <ErrorState error={error} onRetry={reload} />}
      {error?.status === 503 && <Alert tone="info">Payouts are not set up on this site yet.</Alert>}

      {data && (
        <section className={`payout-card${ready ? ' payout-card--ready' : ''}`}>
          <span className="payout-card__icon"><Icon name={ready ? 'check' : 'bank'} size={28} strokeWidth={ready ? 2.6 : 1.8} /></span>
          <div className="payout-card__text">
            <h2 className="panel__title">{ready ? 'Payouts are on' : connected ? 'Finish your Stripe details' : 'Connect a Stripe account'}</h2>
            <p>
              {ready && 'Your earnings are sent to your Stripe account 7 days after each delivery.'}
              {!ready && connected && 'Stripe still needs some details before it can send you money.'}
              {!connected && 'We use Stripe to send your earnings safely. It takes about 5 minutes: your name, phone and bank details.'}
            </p>
            {connected && <p className="muted mono">Account {data.stripe_account_id}</p>}
          </div>
          <div className="payout-card__actions">
            {!ready && <Button onClick={connect} loading={busy}>{connected ? 'Continue on Stripe' : 'Connect with Stripe'}</Button>}
            <Button variant="secondary" onClick={() => { reload(); reloadStore(); }}>Check again</Button>
          </div>
        </section>
      )}
    </>
  );
}
