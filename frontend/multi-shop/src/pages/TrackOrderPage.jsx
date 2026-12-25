import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { trackOrder } from '../api/catalog';
import OrderProgress from '../components/shop/OrderProgress';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import TextField from '../components/ui/TextField';
import { ORDER_STATUS_LABELS, ROUTES } from '../constant';
import { dateTime, shortDate, taka } from '../utils/format';

function OrderResult({ order }) {
  const where = [order.shipping_address?.upazila, order.shipping_address?.district].filter(Boolean).join(', ');
  return (
    <section className="track-result" aria-live="polite">
      <header className="track-result__head">
        <div>
          <p className="eyebrow">Order {order.number}</p>
          <h2 className="track-result__title">{ORDER_STATUS_LABELS[order.status] || order.status}</h2>
          <p className="muted">Placed {shortDate(order.created_at)}{where && ` · delivering to ${where}`}</p>
        </div>
        <div className="track-result__total">
          <span className="muted">{order.payment_method === 'cod' ? 'Cash on delivery' : 'Paid by card'}</span>
          <strong>{taka(order.grand_total)}</strong>
        </div>
      </header>

      {order.vendor_orders.map((part) => (
        <article key={part.id} className="track-part">
          <div className="track-part__head">
            <Link to={ROUTES.store(part.store.slug)} className="track-part__store"><Icon name="store" size={18} />{part.store.name}</Link>
            {part.tracking_number && (
              <span className="track-part__tracking">
                {part.courier_name || 'Courier'} tracking: <strong className="mono">{part.tracking_number}</strong>
              </span>
            )}
          </div>
          <OrderProgress status={part.status} />
          <ul className="track-part__items">
            {part.items.map((item) => (
              <li key={item.id}><span>{item.quantity} × {item.title_snapshot}</span><span>{taka(item.line_total)}</span></li>
            ))}
          </ul>
          <details className="track-part__log">
            <summary>Full history</summary>
            <ol>
              {part.timeline.map((t, i) => (
                <li key={i}><strong>{ORDER_STATUS_LABELS[t.status] || t.status}</strong> · {dateTime(t.at)}{t.note && ` · ${t.note}`}</li>
              ))}
            </ol>
          </details>
        </article>
      ))}
    </section>
  );
}

/** /track — guests follow an order with its number + email (GET orders/track/). */
export default function TrackOrderPage() {
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState({ number: params.get('number') || '', email: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (!form.number.trim()) found.number = 'Enter the order number from your email, e.g. MV-2026-7K3Q9Z.';
    if (!form.email.trim()) found.email = 'Enter the email you used for the order.';
    setErrors(found);
    setMessage('');
    if (Object.keys(found).length) return;
    setLoading(true);
    try {
      setOrder(await trackOrder(form.number.trim().toUpperCase(), form.email.trim()));
      setParams({ number: form.number.trim().toUpperCase() }, { replace: true });
    } catch (err) {
      setOrder(null);
      setMessage(err.status === 404 ? 'No order matches this number and email. Check both and try again.' : err.message);
    } finally {
      setLoading(false);
    }
  }

  const update = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((errs) => ({ ...errs, [field]: undefined }));
  };

  return (
    <div className="container section track-page">
      <div className="track-page__intro">
        <h1 className="page-title">Track an order</h1>
        <p className="muted">Use the order number from your confirmation email. Have an account? <Link to={ROUTES.login}>Log in</Link> to see all your orders.</p>
      </div>
      <form className="track-form" onSubmit={submit} noValidate>
        <TextField id="track-number" label="Order number" value={form.number} onChange={update('number')}
          error={errors.number} placeholder="MV-2026-7K3Q9Z" autoComplete="off" />
        <TextField id="track-email" label="Email" type="email" value={form.email} onChange={update('email')}
          error={errors.email} autoComplete="email" />
        <Button type="submit" loading={loading}>Track order</Button>
      </form>
      {message && <Alert tone="error">{message}</Alert>}
      {order && <OrderResult order={order} />}
    </div>
  );
}
