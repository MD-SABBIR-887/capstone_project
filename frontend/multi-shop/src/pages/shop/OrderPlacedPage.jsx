import { Link, useLocation, useParams } from 'react-router-dom';

import { getOrder } from '../../api/orders';
import Icon from '../../components/ui/Icon';
import { ORDER_STATUS_LABELS, ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';
import { useApi } from '../../hooks/useApi';
import { taka } from '../../utils/format';

/** /order-success/:number — confirmation after checkout. Guests get the tracking link and an account offer (plan.md 3.13). */
export default function OrderPlacedPage() {
  const { number } = useParams();
  const { state } = useLocation();
  const { user } = useAuth();
  const { data: order } = useApi(() => (user ? getOrder(number) : null), [number, user?.id]);
  const cod = (order?.payment_method || state?.paymentMethod) === 'cod';

  return (
    <div className="container section confirm">
      <section className="confirm__hero" role="status">
        <span className="confirm__icon"><Icon name="check" size={30} strokeWidth={2.6} /></span>
        <div>
          <h1 className="confirm__title">Order placed</h1>
          <p className="confirm__lead">
            Order <strong className="mono">{number}</strong> is confirmed.
            {cod ? ' Keep the cash ready; each seller’s courier collects their part.' : ' Your card payment is being confirmed.'}
            {' '}We sent the details to {state?.guestEmail || user?.email || 'your email'}.
          </p>
        </div>
      </section>

      {order && (
        <section className="confirm__card">
          <h2 className="section__title section__title--small">What happens next</h2>
          <ul className="confirm__parts">
            {order.vendor_orders.map((part) => (
              <li key={part.id}>
                <Icon name="truck" size={20} />
                <span><strong>{part.store.name}</strong> packs and ships {part.items.length} {part.items.length === 1 ? 'item' : 'items'} · {ORDER_STATUS_LABELS[part.status]}</span>
                <strong>{taka(Number(part.subtotal) + Number(part.shipping))}</strong>
              </li>
            ))}
          </ul>
          <p className="muted">Total {taka(order.grand_total)}{Number(order.discount_total) > 0 && ` · you saved ${taka(order.discount_total)} as a member`}</p>
        </section>
      )}

      <div className="confirm__actions">
        {user ? (
          <Link to={ROUTES.order(number)} className="btn btn--primary">See your order</Link>
        ) : (
          <Link to={`${ROUTES.track}?number=${encodeURIComponent(number)}`} className="btn btn--primary">Track this order</Link>
        )}
        <Link to={ROUTES.shop} className="btn btn--outline">Keep shopping</Link>
      </div>

      {!user && (
        <section className="confirm__offer">
          <h2 className="section__title section__title--small">Save your details for next time</h2>
          <p className="muted">Create an account with {state?.guestEmail || 'your email'} to see all your orders and check out faster.</p>
          <Link to={ROUTES.register} className="btn btn--secondary">Create an account</Link>
        </section>
      )}
    </div>
  );
}
