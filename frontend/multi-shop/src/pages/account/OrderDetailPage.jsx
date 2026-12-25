import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { cancelOrder, getOrder, requestReturn, reviewProduct, reviewSeller } from '../../api/orders';
import OrderProgress from '../../components/shop/OrderProgress';
import { ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONE, RETURN_REASONS, ROUTES } from '../../constant';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import { dateTime, shortDate, taka, usedLabel } from '../../utils/format';
import NotFoundPage from '../NotFoundPage';

function StarInput({ id, value, onChange }) {
  return (
    <div className="star-input" role="radiogroup" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className="field__label">Your rating</span>
      <div className="star-input__row">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}
            className={`star-input__star${n <= value ? ' star-input__star--on' : ''}`} onClick={() => onChange(n)}>★</button>
        ))}
      </div>
    </div>
  );
}

/** Rating + text, then onSubmit(rating, text). Used for product and seller reviews. */
function ReviewForm({ id, prompt, onSubmit, onCancel }) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit(rating, text.trim());
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="inline-form" onSubmit={send}>
      <p className="inline-form__title">{prompt}</p>
      <StarInput id={id} value={rating} onChange={setRating} />
      <label htmlFor={`${id}-text`} className="field__label">What should other buyers know? (optional)</label>
      <textarea id={`${id}-text`} rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} className="textarea" />
      {error && <Alert tone="error">{error}</Alert>}
      <div className="inline-form__actions">
        <Button type="submit" loading={busy}>Post review</Button>
        <button type="button" className="link-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function CancelForm({ onSubmit, onCancel }) {
  const [reason, setReason] = useState('Ordered by mistake');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit(reason);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="inline-form inline-form--warn" onSubmit={send}>
      <p className="inline-form__title">Cancel this part of the order?</p>
      <label htmlFor="cancel-reason" className="field__label">Reason</label>
      <select id="cancel-reason" className="select" value={reason} onChange={(e) => setReason(e.target.value)}>
        {['Ordered by mistake', 'Found a better price', 'Delivery takes too long', 'Other'].map((r) => <option key={r}>{r}</option>)}
      </select>
      <p className="muted">If you paid by card, the money goes back to your card automatically.</p>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="inline-form__actions">
        <Button type="submit" loading={busy} className="btn--danger">Yes, cancel</Button>
        <button type="button" className="link-btn" onClick={onCancel}>Keep my order</button>
      </div>
    </form>
  );
}

function ReturnForm({ part, onSubmit, onCancel }) {
  const [qty, setQty] = useState(() => Object.fromEntries(part.items.map((i) => [i.id, 0])));
  const [reason, setReason] = useState(RETURN_REASONS[0]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const chosen = Object.entries(qty).filter(([, q]) => q > 0).map(([id, q]) => ({ order_item_id: Number(id), quantity: q }));

  async function send(e) {
    e.preventDefault();
    if (!chosen.length) {
      setError('Choose at least one item to return.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit(chosen, reason);
    } catch (err) {
      setError(err.fields.items || err.message);
      setBusy(false);
    }
  }

  return (
    <form className="inline-form" onSubmit={send}>
      <p className="inline-form__title">Return items</p>
      {part.items.map((item) => (
        <label key={item.id} htmlFor={`ret-${item.id}`} className="return-row">
          <span>{item.title_snapshot}</span>
          <select id={`ret-${item.id}`} className="select" value={qty[item.id]}
            onChange={(e) => setQty((q) => ({ ...q, [item.id]: Number(e.target.value) }))}>
            {Array.from({ length: item.quantity + 1 }, (_, n) => <option key={n} value={n}>{n === 0 ? 'Keep' : `Return ${n}`}</option>)}
          </select>
        </label>
      ))}
      <label htmlFor="ret-reason" className="field__label">Reason</label>
      <select id="ret-reason" className="select" value={reason} onChange={(e) => setReason(e.target.value)}>
        {RETURN_REASONS.map((r) => <option key={r}>{r}</option>)}
      </select>
      <p className="muted">The item price is refunded after the seller receives it. Delivery fees are not refunded.</p>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="inline-form__actions">
        <Button type="submit" loading={busy}>Request return</Button>
        <button type="button" className="link-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function PartCard({ order, part, onDone }) {
  const { notify } = useShop();
  const [open, setOpen] = useState(null); // 'cancel' | 'return' | 'seller' | item id

  async function run(fn, success) {
    const result = await fn();
    setOpen(null);
    notify(success);
    onDone(result);
  }

  return (
    <article className="track-part">
      <div className="track-part__head">
        <Link to={ROUTES.store(part.store.slug)} className="track-part__store"><Icon name="store" size={18} />{part.store.name}</Link>
        <span className={`status status--${ORDER_STATUS_TONE[part.status] || 'primary'}`}>{ORDER_STATUS_LABELS[part.status]}</span>
      </div>
      <OrderProgress status={part.status} />
      {part.tracking_number && (
        <p className="track-part__tracking">{part.courier_name || 'Courier'} tracking: <strong className="mono">{part.tracking_number}</strong></p>
      )}

      <ul className="detail-items">
        {part.items.map((item) => (
          <li key={item.id} className="detail-item">
            <span className="detail-item__name">
              {item.product_slug ? <Link to={ROUTES.product(item.product_slug)}>{item.title_snapshot}</Link> : item.title_snapshot}
              <span className="muted">{item.quantity} × {taka(item.unit_price)}{Number(item.member_discount) > 0 && ` · saved ${taka(item.member_discount)} each`}{usedLabel(item.condition) && ` · ${usedLabel(item.condition)}`}</span>
            </span>
            <strong>{taka(item.line_total)}</strong>
            {item.can_review && open !== item.id && (
              <button type="button" className="btn btn--secondary btn--small" onClick={() => setOpen(item.id)}>Review</button>
            )}
            {open === item.id && (
              <div className="detail-item__form">
                <ReviewForm id={`rv-${item.id}`} prompt={`How was “${item.title_snapshot}”?`} onCancel={() => setOpen(null)}
                  onSubmit={(rating, text) => run(() => reviewProduct(item.product_slug, item.id, rating, text), 'Thank you for your review.')} />
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="part-actions">
        <span className="muted">Items {taka(part.subtotal)} · delivery {taka(part.shipping)}</span>
        {part.can_cancel && !open && <button type="button" className="link-btn link-btn--danger" onClick={() => setOpen('cancel')}>Cancel this part</button>}
        {part.can_request_return && !open && <button type="button" className="btn btn--secondary btn--small" onClick={() => setOpen('return')}><Icon name="return" size={16} />Return items</button>}
        {part.can_review_seller && !open && <button type="button" className="btn btn--secondary btn--small" onClick={() => setOpen('seller')}>Rate the seller</button>}
      </div>
      {open === 'cancel' && (
        <CancelForm onCancel={() => setOpen(null)}
          onSubmit={(reason) => run(() => cancelOrder(order.number, part.id, reason), 'This part of your order is cancelled.')} />
      )}
      {open === 'return' && (
        <ReturnForm part={part} onCancel={() => setOpen(null)}
          onSubmit={(items, reason) => run(() => requestReturn(order.number, part.id, items, reason), 'Return requested. The seller will reply soon.')} />
      )}
      {open === 'seller' && (
        <ReviewForm id={`sr-${part.id}`} prompt={`How was ${part.store.name} as a seller?`} onCancel={() => setOpen(null)}
          onSubmit={(rating, text) => run(() => reviewSeller(order.number, part.id, rating, text), 'Thank you for rating the seller.')} />
      )}

      <details className="track-part__log">
        <summary>Full history</summary>
        <ol>
          {part.timeline.map((t, i) => (
            <li key={i}><strong>{ORDER_STATUS_LABELS[t.status] || t.status}</strong> · {dateTime(t.at)}{t.note && ` · ${t.note}`}</li>
          ))}
        </ol>
      </details>
    </article>
  );
}

/** /account/orders/:number — status per seller, cancel, return and reviews (FR-32, FR-38, FR-55). */
export default function OrderDetailPage() {
  const { number } = useParams();
  const { data: order, error, loading, reload } = useApi(() => getOrder(number), [number]);
  const [warnings, setWarnings] = useState([]);

  if (error?.status === 404) return <NotFoundPage />;
  if (loading) return <div className="skeleton skeleton--card" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const address = order.shipping_address || {};
  const onDone = (result) => {
    setWarnings(result?.warnings || []);
    reload();
  };

  return (
    <>
      <Link to={ROUTES.orders} className="back-link"><Icon name="chevronLeft" size={16} />All orders</Link>
      <div className="page-head">
        <div>
          <h1 className="page-title page-title--account mono">{order.number}</h1>
          <p className="muted">Placed {shortDate(order.created_at)} · {order.payment_method === 'cod' ? 'Cash on delivery' : 'Card'} · {order.payment_status.replace('_', ' ')}</p>
        </div>
        <span className={`status status--${ORDER_STATUS_TONE[order.status] || 'primary'}`}>{ORDER_STATUS_LABELS[order.status]}</span>
      </div>
      {warnings.map((w) => <Alert key={w} tone="info">{w}</Alert>)}

      <div className="detail-grid">
        <div className="detail-parts">
          {order.vendor_orders.map((part) => <PartCard key={part.id} order={order} part={part} onDone={onDone} />)}
        </div>
        <aside className="detail-side">
          <section className="side-card">
            <h2 className="side-card__title"><Icon name="pin" size={18} />Delivery address</h2>
            <p>{address.full_name}<br />{[address.line1, address.area].filter(Boolean).join(', ')}<br />{[address.upazila, address.district, address.division].filter(Boolean).join(', ')}<br />{address.phone}</p>
          </section>
          <section className="side-card">
            <h2 className="side-card__title"><Icon name="receipt" size={18} />Payment</h2>
            <dl className="side-card__totals">
              <div><dt>Items</dt><dd>{taka(order.subtotal)}</dd></div>
              {Number(order.discount_total) > 0 && <div className="saving"><dt>Member savings</dt><dd>−{taka(order.discount_total)}</dd></div>}
              <div><dt>Delivery</dt><dd>{taka(order.shipping_total)}</dd></div>
              <div className="side-card__grand"><dt>Total</dt><dd>{taka(order.grand_total)}</dd></div>
            </dl>
          </section>
        </aside>
      </div>
    </>
  );
}
