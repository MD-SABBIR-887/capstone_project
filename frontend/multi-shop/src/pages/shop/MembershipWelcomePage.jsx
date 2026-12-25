import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { getMySubscription } from '../../api/catalog';
import Icon from '../../components/ui/Icon';
import { ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';
import { shortDate } from '../../utils/format';

const CHECKS = 8; // ~20 seconds: Stripe's webhook normally arrives within a few seconds
const EVERY_MS = 2500;

/** /membership/success — Stripe sends people here after paying. Waits for the webhook to switch membership on. */
export default function MembershipWelcomePage() {
  const { user, refreshUser } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState({ sub: null, tries: 0 });

  // Keyed on the user's id: refreshUser() replaces the user object and must not start the checks again.
  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    let tries = 0;
    let timer = null;
    const check = () => {
      tries += 1;
      getMySubscription()
        .then((sub) => {
          if (!active) return;
          setState({ sub, tries });
          if (sub.is_member) refreshUser();
          else if (tries < CHECKS) timer = setTimeout(check, EVERY_MS);
        })
        .catch(() => { if (active && tries < CHECKS) timer = setTimeout(check, EVERY_MS); });
    };
    check();
    return () => { active = false; clearTimeout(timer); };
  }, [userId, refreshUser]);

  const sub = state.sub;
  const active = sub?.is_member;
  const gaveUp = !active && state.tries >= CHECKS;

  return (
    <div className="container section confirm">
      <section className={`confirm__hero${active ? '' : ' confirm__hero--waiting'}`} role="status">
        <span className="confirm__icon">{active ? <Icon name="check" size={30} strokeWidth={2.6} /> : <span className="btn__spinner btn__spinner--large" />}</span>
        <div>
          <h1 className="confirm__title">{active ? 'Welcome, member!' : 'Thank you! Activating your membership…'}</h1>
          <p className="confirm__lead">
            {active && <>Your <strong>{sub.plan.name}</strong> plan is active{sub.current_period_end && ` until ${shortDate(sub.current_period_end)}`}. Member prices now show across the shop.</>}
            {!active && !gaveUp && 'Your payment went through. We are waiting for Stripe to confirm it; this usually takes a few seconds.'}
            {gaveUp && 'Your payment went through, but the confirmation is taking longer than usual. It will switch on by itself; check back in a minute.'}
            {!user && ' Log in to see your membership.'}
          </p>
        </div>
      </section>

      <section className="confirm__card">
        <h2 className="section__title section__title--small">What you get</h2>
        <ul className="benefits">
          <li><Icon name="check" size={18} strokeWidth={2.2} />The member price on every product that has one</li>
          <li><Icon name="check" size={18} strokeWidth={2.2} />A plan discount on products without one</li>
          <li><Icon name="check" size={18} strokeWidth={2.2} />Products only members can see and buy</li>
        </ul>
      </section>

      <div className="confirm__actions">
        <Link to={`${ROUTES.shop}?members_only=true`} className="btn btn--primary">See members-only products</Link>
        <Link to={ROUTES.myMembership} className="btn btn--outline">My membership</Link>
      </div>
    </div>
  );
}
