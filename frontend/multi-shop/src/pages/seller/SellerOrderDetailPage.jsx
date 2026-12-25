import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { getVendorOrder, updateVendorOrder } from '../../api/vendor';
import { useSeller } from '../../components/seller/useSeller';
import OrderProgress from '../../components/shop/OrderProgress';
import { ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import { COURIERS, ORDER_STATUS_LABELS, ORDER_STATUS_TONE, ROUTES } from '../../constant';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import { commissionText, dateTime, taka, usedLabel } from '../../utils/format';
import NotFoundPage from '../NotFoundPage';

const ACTION = {
  processing: { label: 'Start packing', variant: 'primary' },
  shipped: { label: 'Mark shipped', variant: 'primary' },
  delivered: { label: 'Mark delivered', variant: 'primary' },
  cancelled: { label: 'Cancel this order', variant: 'danger' },
};

/** /vendor/orders/:id — items, address, money, and the next allowed status (PATCH vendor/orders/{id}/). */
export default function SellerOrderDetailPage() {
  const { id } = useParams();
  const { reloadBadge } = useSeller();
  const { notify } = useShop();
  const { data: order, error, loading, reload } = useApi(() => getVendorOrder(id), [id]);
  const [tracking, setTracking] = useState(null); // null = use the saved value
  const [courier, setCourier] = useState(null);
  const [reason, setReason] = useState('Out of stock');
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');

  if (error?.status === 404) return <NotFoundPage />;
  if (loading) return <div className="skeleton skeleton--block" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const trackingValue = tracking ?? order.tracking_number;
  const courierValue = courier ?? (order.courier_name || COURIERS[0]);
  const a = order.shipping_address || {};

  async function change(fields, done) {
    setBusy(fields.status || 'save');
    setMessage('');
    try {
      await updateVendorOrder(order.id, fields);
      notify(done);
      setConfirmCancel(false);
      setTracking(null);
      setCourier(null);
      reload();
      reloadBadge();
    } catch (err) {
      setMessage(err.fields.status || err.message);
    } finally {
      setBusy('');
    }
  }

  const withTracking = { tracking_number: trackingValue.trim(), courier_name: trackingValue.trim() ? courierValue : '' };

  return (
    <>
      <Link to={ROUTES.vendorOrders} className="back-link"><Icon name="chevronLeft" size={16} />All orders</Link>
      <div className="page-head">
        <div>
          <h1 className="page-title page-title--account mono">{order.order_number}</h1>
          <p className="muted">{dateTime(order.created_at)} · {order.payment_method === 'cod' ? 'Cash on delivery: collect the money' : 'Paid by card'}</p>
        </div>
        <span className={`status status--${ORDER_STATUS_TONE[order.status] || 'primary'}`}>{ORDER_STATUS_LABELS[order.status]}</span>
      </div>
      {message && <Alert tone="error">{message}</Alert>}

      <div className="detail-grid">
        <div className="detail-parts">
          <section className="track-part">
            <OrderProgress status={order.status} />
            {order.allowed_next.length > 0 && (
              <div className="next-steps">
                <div className="ship-card__fields">
                  <label htmlFor="so-trk">Tracking number
                    <input id="so-trk" value={trackingValue} maxLength={100} onChange={(e) => setTracking(e.target.value)} placeholder="Optional" />
                  </label>
                  <label htmlFor="so-cour">Courier
                    <select id="so-cour" className="select" value={courierValue} onChange={(e) => setCourier(e.target.value)}>
                      {COURIERS.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </label>
                </div>
                <div className="next-steps__buttons">
                  {order.allowed_next.filter((s) => s !== 'cancelled').map((s) => (
                    <Button key={s} variant={ACTION[s].variant} loading={busy === s} disabled={Boolean(busy)}
                      onClick={() => change({ status: s, ...(s === 'shipped' ? withTracking : {}) }, `Order is now ${ORDER_STATUS_LABELS[s].toLowerCase()}. The buyer gets an email.`)}>
                      {ACTION[s].label}
                    </Button>
                  ))}
                  {trackingValue !== order.tracking_number && (
                    <Button variant="secondary" loading={busy === 'save'} disabled={Boolean(busy)} onClick={() => change(withTracking, 'Tracking number saved.')}>Save tracking</Button>
                  )}
                  {order.allowed_next.includes('cancelled') && !confirmCancel && (
                    <button type="button" className="link-btn link-btn--danger" onClick={() => setConfirmCancel(true)}>Cancel this order</button>
                  )}
                </div>
                {confirmCancel && (
                  <div className="inline-form inline-form--warn">
                    <p className="inline-form__title">Cancel your part of this order?</p>
                    <label htmlFor="so-reason" className="field__label">Reason the buyer will see</label>
                    <select id="so-reason" className="select" value={reason} onChange={(e) => setReason(e.target.value)}>
                      {['Out of stock', 'Cannot deliver to this area', 'Buyer asked to cancel', 'Other'].map((r) => <option key={r}>{r}</option>)}
                    </select>
                    <p className="muted">The stock goes back, and a card payment is refunded to the buyer automatically.</p>
                    <div className="inline-form__actions">
                      <Button className="btn--danger" loading={busy === 'cancelled'} onClick={() => change({ status: 'cancelled', note: reason }, 'Order cancelled.')}>Yes, cancel</Button>
                      <button type="button" className="link-btn" onClick={() => setConfirmCancel(false)}>Keep the order</button>
                    </div>
                  </div>
                )}
              </div>
            )}
            {!order.allowed_next.length && order.tracking_number && (
              <p className="track-part__tracking">{order.courier_name || 'Courier'} tracking: <strong className="mono">{order.tracking_number}</strong></p>
            )}

            <ul className="detail-items">
              {order.items.map((item) => (
                <li key={item.id} className="detail-item">
                  <span className="detail-item__name">
                    {item.title_snapshot}
                    <span className="muted">{item.quantity} × {taka(item.unit_price)}{item.sku && ` · SKU ${item.sku}`}{usedLabel(item.condition) && ` · ${usedLabel(item.condition)}`}</span>
                  </span>
                  <strong>{taka(item.line_total)}</strong>
                </li>
              ))}
            </ul>
            {order.customer_note && <Alert tone="info">Buyer’s note: {order.customer_note}</Alert>}
            <details className="track-part__log">
              <summary>Full history</summary>
              <ol>{order.timeline.map((t, i) => <li key={i}><strong>{ORDER_STATUS_LABELS[t.status] || t.status}</strong> · {dateTime(t.at)}{t.note && ` · ${t.note}`}</li>)}</ol>
            </details>
          </section>
        </div>
        <aside className="detail-side">
          <section className="side-card">
            <h2 className="side-card__title"><Icon name="pin" size={18} />Ship to</h2>
            <p>{a.full_name}<br />{[a.line1, a.area].filter(Boolean).join(', ')}<br />{[a.upazila, a.district, a.division].filter(Boolean).join(', ')}{a.postcode && ` ${a.postcode}`}<br /><a href={`tel:${a.phone}`}>{a.phone}</a></p>
          </section>
          <section className="side-card">
            <h2 className="side-card__title"><Icon name="cash" size={18} />Money</h2>
            <dl className="side-card__totals">
              <div><dt>Items</dt><dd>{taka(order.subtotal)}</dd></div>
              <div><dt>Delivery fee</dt><dd>{taka(order.shipping)}</dd></div>
              <div><dt>{Number(order.commission_rate) > 0 ? `Commission (${Number(order.commission_rate)}%)` : 'Commission'}</dt><dd>{Number(order.commission) > 0 ? `−${taka(order.commission)}` : 'None'}</dd></div>
              <div className="side-card__grand"><dt>Your earning</dt><dd>{taka(order.vendor_earning)}</dd></div>
            </dl>
            <p className="muted">Paid to you 7 days after delivery. This order keeps the rate it was placed with ({commissionText(order.commission_rate)}).</p>
          </section>
        </aside>
      </div>
    </>
  );
}
