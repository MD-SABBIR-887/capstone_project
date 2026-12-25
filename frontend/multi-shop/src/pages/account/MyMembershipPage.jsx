import { useState } from 'react';
import { Link } from 'react-router-dom';

import { getMySubscription, openBillingPortal } from '../../api/catalog';
import { ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import { ROUTES } from '../../constant';
import { useApi } from '../../hooks/useApi';
import { shortDate } from '../../utils/format';

const STATUS_TEXT = {
  active: 'Active', trialing: 'Free trial', past_due: 'Payment failed', canceled: 'Cancelled',
  incomplete: 'Waiting for payment', incomplete_expired: 'Payment not finished', unpaid: 'Unpaid', paused: 'Paused',
};

/** /account/membership — plan, renewal date, and the Stripe Customer Portal (FR-20). */
export default function MyMembershipPage() {
  const { data: sub, error, loading, reload } = useApi(getMySubscription, []);
  const [opening, setOpening] = useState(false);
  const [message, setMessage] = useState('');

  async function manage() {
    setOpening(true);
    setMessage('');
    try {
      const { url } = await openBillingPortal();
      window.location.assign(url);
    } catch (err) {
      setMessage(err.status === 503 ? 'Billing is not set up yet. Please try again later.' : err.message);
      setOpening(false);
    }
  }

  return (
    <>
      <h1 className="page-title page-title--account">Membership</h1>
      {loading && <div className="skeleton skeleton--card" />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {message && <Alert tone="error">{message}</Alert>}

      {sub && !sub.status && (
        <section className="member-card member-card--join">
          <span className="badge badge--member badge--caps">Membership</span>
          <h2 className="member-card__title">You are not a member yet</h2>
          <p>Members pay less on every order and can buy members-only products.</p>
          <Link to={ROUTES.membership} className="btn btn--member">See plans</Link>
        </section>
      )}

      {sub?.status && (
        <section className={`member-card${sub.is_member ? '' : ' member-card--off'}`}>
          <div className="member-card__head">
            <span>
              <span className="member-card__plan">{sub.plan.name} plan</span>
              <h2 className="member-card__title">{sub.is_member ? 'You are a member' : 'Your benefits are off'}</h2>
            </span>
            <span className={`status status--${sub.is_member ? 'success' : 'danger'}`}>{STATUS_TEXT[sub.status] || sub.status}</span>
          </div>
          <dl className="member-card__facts">
            {sub.current_period_end && (
              <div><dt>{sub.cancel_at_period_end || sub.status === 'canceled' ? 'Ends on' : 'Renews on'}</dt><dd>{shortDate(sub.current_period_end)}</dd></div>
            )}
            {sub.trial_end && sub.status === 'trialing' && <div><dt>Free trial until</dt><dd>{shortDate(sub.trial_end)}</dd></div>}
            {sub.grace_ends_at && <div><dt>Benefits stop on</dt><dd>{shortDate(sub.grace_ends_at)}</dd></div>}
          </dl>
          {sub.status === 'past_due' && (
            <Alert tone="info">Your last renewal payment failed. Update your card before {shortDate(sub.grace_ends_at)} to keep member prices.</Alert>
          )}
          {sub.cancel_at_period_end && sub.status !== 'canceled' && (
            <Alert tone="info">You cancelled. You keep member prices until {shortDate(sub.current_period_end)}.</Alert>
          )}
          <div className="member-card__actions">
            <Button onClick={manage} loading={opening}><Icon name="card" size={18} />Manage card, invoices or cancel</Button>
            {!sub.is_member && <Link to={ROUTES.membership} className="btn btn--outline">Choose a plan</Link>}
          </div>
        </section>
      )}
    </>
  );
}
