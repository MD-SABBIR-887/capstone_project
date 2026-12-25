import { useState } from 'react';
import { Link } from 'react-router-dom';

import { getMySubscription, getPlans, openBillingPortal, startSubscriptionCheckout } from '../api/catalog';
import { EmptyState, ErrorState } from '../components/shop/States';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import { ROUTES } from '../constant';
import { useAuth } from '../context/useAuth';
import { useShop } from '../context/useShop';
import { useApi } from '../hooks/useApi';
import { shortDate, taka } from '../utils/format';

const FAQ = [
  ['What does a member get?', 'The member price on every product that has one, a discount on products without one, and products that only members can see and buy.'],
  ['Can I cancel?', 'Yes, any time from your account. You keep member prices until the end of the period you paid for.'],
  ['What if a renewal payment fails?', 'Your benefits continue for a few days while you update your card. After that, normal prices apply again.'],
  ['How do I pay?', 'By card, through Stripe. Renewals are automatic and you can see every invoice.'],
];

function MyStatus() {
  const { data: sub } = useApi(getMySubscription, []);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');
  if (!sub?.status) return null;

  async function manage() {
    setOpening(true);
    setError('');
    try {
      const { url } = await openBillingPortal();
      window.location.assign(url); // Stripe Customer Portal: card, cancel, invoices (FR-20)
    } catch (err) {
      setError(err.status === 503 ? 'Billing is not set up yet. Please try again later.' : err.message);
      setOpening(false);
    }
  }

  return (
    <div className="membership__status">
      <Alert tone={sub.is_member ? 'success' : 'info'}>
        {sub.is_member
          ? <>You are a member on the <strong>{sub.plan.name}</strong> plan. {sub.cancel_at_period_end ? 'It ends' : 'It renews'} on {shortDate(sub.current_period_end)}.</>
          : <>Your membership is <strong>{sub.status.replace('_', ' ')}</strong>. Choose a plan below to join again.</>}
      </Alert>
      <Button variant="secondary" onClick={manage} loading={opening}>Manage card, invoices or cancel</Button>
      {error && <Alert tone="error">{error}</Alert>}
    </div>
  );
}

/** /membership — plans (FR-16) and Stripe Checkout (FR-17). Stripe sends people back to /membership/success. */
export default function MembershipPage() {
  const { user } = useAuth();
  const { goToLogin } = useShop();
  const { data: plans, error, loading, reload } = useApi(getPlans, []);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState('');

  async function choose(plan) {
    if (!user) {
      goToLogin();
      return;
    }
    setMessage('');
    setBusyId(plan.id);
    try {
      const { url } = await startSubscriptionCheckout(plan.id);
      window.location.assign(url); // Stripe Checkout; it sends people back to /membership/success
    } catch (err) {
      setMessage(err.status === 503 ? 'Card payments are not set up yet, so memberships cannot be bought right now.' : err.message);
      setBusyId(null);
    }
  }

  return (
    <>
      <section className="member-band member-band--page">
        <div className="container member-band__inner">
          <div className="member-band__text">
            <span className="badge badge--member badge--caps">Membership</span>
            <h1 className="member-band__title">Pay less on every order.</h1>
            <p className="member-band__lead">Member prices across hundreds of sellers, plus products only members can buy.</p>
          </div>
        </div>
      </section>

      <div className="container section membership">
        {user && <MyStatus />}
        {message && <Alert tone="error">{message}</Alert>}
        {loading && <div className="plan-grid"><div className="skeleton skeleton--card" /><div className="skeleton skeleton--card" /></div>}
        {error && <ErrorState error={error} onRetry={reload} />}
        {plans && !plans.length && <EmptyState title="No plans yet">Membership plans will appear here soon.</EmptyState>}
        {plans?.length > 0 && (
          <div className="plan-grid">
            {plans.map((plan, i) => (
              <article key={plan.id} className={`plan${i === plans.length - 1 && plans.length > 1 ? ' plan--featured' : ''}`}>
                <h2 className="plan__name">{plan.name}</h2>
                <p className="plan__price">{taka(plan.price)}<span> / {plan.interval}</span></p>
                {plan.trial_days > 0 && <p className="plan__trial">{plan.trial_days}-day free trial</p>}
                {plan.description && <p className="plan__desc">{plan.description}</p>}
                <ul className="plan__benefits">
                  {Number(plan.member_discount_percent) > 0 && (
                    <li><Icon name="check" size={18} strokeWidth={2.2} />{Number(plan.member_discount_percent)}% off where a seller has no member price</li>
                  )}
                  {(plan.benefits || []).map((b) => <li key={b}><Icon name="check" size={18} strokeWidth={2.2} />{b}</li>)}
                </ul>
                <Button onClick={() => choose(plan)} loading={busyId === plan.id} disabled={busyId !== null || user?.is_member}>
                  {user?.is_member ? 'You are a member' : user ? `Choose ${plan.name}` : 'Log in to join'}
                </Button>
              </article>
            ))}
          </div>
        )}

        <section className="faq" aria-labelledby="faq-title">
          <h2 id="faq-title" className="section__title">Questions</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} className="faq__item">
              <summary>{q}<Icon name="chevronDown" size={18} /></summary>
              <p>{a}</p>
            </details>
          ))}
        </section>
        <p className="muted">Questions about an order instead? <Link to={ROUTES.track}>Track an order</Link>.</p>
      </div>
    </>
  );
}
