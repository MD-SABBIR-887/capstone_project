import { useState } from 'react';
import { Link } from 'react-router-dom';

import { markShipped } from '../../api/vendor';
import { COURIERS, ROUTES } from '../../constant';
import { useShop } from '../../context/useShop';
import { shortDate, taka } from '../../utils/format';
import Button from '../ui/Button';

function waiting(createdAt) {
  const hours = (Date.now() - new Date(createdAt).getTime()) / 3600000;
  if (hours < 1) return { text: 'Just now', tone: 'muted' };
  if (hours < 24) return { text: `${Math.floor(hours)} hours ago`, tone: 'muted' };
  const days = Math.floor(hours / 24);
  return { text: days === 1 ? 'Yesterday' : `Waiting ${days} days`, tone: days >= 2 ? 'danger' : 'member' };
}

/** One order to ship, with a one-tap "Mark shipped" that asks for the tracking number (plan.md 3.12). */
export default function ShipCard({ order, onShipped }) {
  const { notify } = useShop();
  const [open, setOpen] = useState(false);
  const [tracking, setTracking] = useState('');
  const [courier, setCourier] = useState(COURIERS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const age = waiting(order.created_at);
  const cod = order.payment_method === 'cod';

  async function ship(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await markShipped(order, { trackingNumber: tracking.trim(), courier: tracking.trim() ? courier : '' });
      notify(`Order ${order.order_number} marked as shipped. The buyer gets an email.`);
      onShipped();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <article className="ship-card">
      <div className="ship-card__top">
        <Link to={ROUTES.vendorOrder(order.id)} className="mono">{order.order_number}</Link>
        <span className={`ship-card__age ship-card__age--${age.tone}`} title={shortDate(order.created_at)}>{age.text}</span>
      </div>
      <p className="ship-card__what"><strong>{order.item_count} {order.item_count === 1 ? 'item' : 'items'}</strong> for {order.customer_name || 'the buyer'}</p>
      <div className="ship-card__bottom">
        <span className={`ship-card__pay ship-card__pay--${cod ? 'cash' : 'paid'}`}>{cod ? 'Collect cash' : 'Paid'} · {taka(Number(order.subtotal) + Number(order.shipping))}</span>
        {!open && <Button className="btn--small" onClick={() => setOpen(true)}>Mark shipped</Button>}
      </div>
      {open && (
        <form className="ship-card__form" onSubmit={ship}>
          <div className="ship-card__fields">
            <label htmlFor={`trk-${order.id}`}>Tracking number (optional)
              <input id={`trk-${order.id}`} value={tracking} onChange={(e) => setTracking(e.target.value)} maxLength={100} placeholder="e.g. SA123456" />
            </label>
            <label htmlFor={`cour-${order.id}`}>Courier
              <select id={`cour-${order.id}`} value={courier} onChange={(e) => setCourier(e.target.value)} className="select">
                {COURIERS.map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
          </div>
          {error && <p className="field__error">{error}</p>}
          <div className="inline-form__actions">
            <Button type="submit" className="btn--small" loading={busy}>Confirm shipped</Button>
            <button type="button" className="link-btn" onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </form>
      )}
    </article>
  );
}
