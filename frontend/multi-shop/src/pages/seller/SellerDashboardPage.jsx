import { useState } from 'react';
import { Link } from 'react-router-dom';

import { getStats, getVendorOrders } from '../../api/vendor';
import SalesChart from '../../components/seller/SalesChart';
import ShipCard from '../../components/seller/ShipCard';
import { useSeller } from '../../components/seller/useSeller';
import { EmptyState, ErrorState } from '../../components/shop/States';
import { ROUTES, STATS_PERIODS, TO_SHIP_STATUSES } from '../../constant';
import { useApi } from '../../hooks/useApi';
import { commissionText, taka } from '../../utils/format';

/** /vendor — approved design "To-do + teal rail": today's jobs first, then money (FR-41). */
export default function SellerDashboardPage() {
  const { store, approved, reloadBadge } = useSeller();
  const [period, setPeriod] = useState('30d');
  const { data: stats, error, loading, reload } = useApi(() => (approved ? getStats(period) : null), [approved, period], { keepPrevious: true });
  const { data: orders, reload: reloadOrders } = useApi(() => (approved ? getVendorOrders({ page_size: 100 }) : null), [approved], { keepPrevious: true });

  if (!approved) {
    return (
      <EmptyState icon="store" title="Your dashboard opens after approval">
        Meanwhile, <Link to={ROUTES.vendorProductNew}>add your first products</Link> as drafts and fill in your <Link to={ROUTES.vendorStore}>store settings</Link>.
      </EmptyState>
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;

  // Oldest first: the order that has waited longest is the one to ship now.
  const toShip = (orders?.results || []).filter((o) => TO_SHIP_STATUSES.includes(o.status))
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  const lowStock = stats?.low_stock || [];
  const needsPayout = stats && !stats.payouts_enabled;
  const tasks = (toShip.length ? 1 : 0) + (needsPayout ? 1 : 0) + (lowStock.length ? 1 : 0);
  const days = STATS_PERIODS.find((p) => p.value === period)?.days;
  const topMax = Math.max(1, ...(stats?.top_products || []).map((t) => t.sold));

  return (
    <div className="dash">
      <div>
        <h1 className="dash__title">{tasks === 0 ? 'Nothing needs you right now' : `${tasks} ${tasks === 1 ? 'thing needs' : 'things need'} you today`}</h1>
        <p className="muted">{tasks === 0 ? 'All orders are shipped and stock is fine. Add a product or check your numbers below.' : 'Oldest order first. Everything else is running.'}</p>
      </div>

      {toShip.length > 0 && (
        <section className="dash-task dash-task--main" aria-labelledby="ship-title">
          <div className="dash-task__head">
            <h2 id="ship-title">Ship {toShip.length} {toShip.length === 1 ? 'order' : 'orders'}</h2>
            <Link to={ROUTES.vendorOrders}>Open orders</Link>
          </div>
          <div className="ship-grid">
            {toShip.map((o) => (
              <ShipCard key={o.id} order={o} onShipped={() => { reloadOrders(); reloadBadge(); reload(); }} />
            ))}
          </div>
        </section>
      )}

      {(needsPayout || lowStock.length > 0) && (
        <div className="dash-pair">
          {needsPayout && (
            <section className="dash-task dash-task--payout">
              <h2>Connect your payout account</h2>
              <p>{Number(stats.earnings.pending) > 0 ? `${taka(stats.earnings.pending)} is waiting.` : 'Do it before your first sale.'} Connect a Stripe account so we can send your money 7 days after each delivery.</p>
              <Link to={ROUTES.vendorPayouts} className="btn btn--member-dark btn--small">Set up payouts</Link>
            </section>
          )}
          {lowStock.length > 0 && (
            <section className="dash-task">
              <h2>Restock {lowStock.length} {lowStock.length === 1 ? 'item' : 'items'}</h2>
              <ul className="restock">
                {lowStock.slice(0, 5).map((l) => (
                  <li key={`${l.product_id}-${l.variant}`}>
                    <span>{l.title}{l.variant && ` · ${l.variant}`}</span>
                    <strong className={l.stock === 0 ? 'restock__out' : 'restock__low'}>{l.stock === 0 ? 'Sold out' : `${l.stock} left`}</strong>
                    <Link to={ROUTES.vendorProduct(l.product_id)}>Update</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      <section className="dash-money" aria-label="Sales and earnings">
        <div className="dash-money__numbers">
          <div className="chip-group" role="group" aria-label="Period">
            {STATS_PERIODS.map((p) => (
              <button key={p.value} type="button" aria-pressed={period === p.value}
                className={`chip${period === p.value ? ' chip--active' : ''}`} onClick={() => setPeriod(p.value)}>{p.label}</button>
            ))}
          </div>
          <div>
            <span className="muted">Sales{days ? `, last ${days} days` : ', all time'}</span>
            <p className="dash-money__big" aria-busy={loading || undefined}>{stats ? taka(stats.sales_total) : '…'}</p>
            <span className="muted">{stats ? `${stats.order_count} orders · ${Number(stats.rating_avg).toFixed(1)} ★ from ${stats.review_count} reviews` : ' '}</span>
          </div>
          <div className="dash-money__pair">
            <div className="money-box money-box--pending"><span>Pending earnings</span><strong>{stats ? taka(stats.earnings.pending) : '…'}</strong></div>
            <div className="money-box money-box--paid"><span>Paid out</span><strong>{stats ? taka(stats.earnings.paid_out) : '…'}</strong></div>
          </div>
          <p className="muted dash-money__note">Paid 7 days after delivery{Number(store.commission_rate) > 0 ? `, minus ${commissionText(store.commission_rate)} set by MultiShop` : ', with no commission'}. <Link to={ROUTES.vendorEarnings}>See payouts</Link></p>
        </div>
        <div className="dash-money__chart">
          {stats ? <SalesChart salesByDay={stats.sales_by_day} days={days} /> : <div className="skeleton skeleton--banner" />}
        </div>
      </section>

      <section className="dash-task">
        <h2>Best sellers</h2>
        {!stats?.top_products.length ? (
          <p className="muted">Your best-selling products show here after your first orders.</p>
        ) : (
          <ul className="best-list">
            {stats.top_products.map((t) => (
              <li key={t.product_id || t.title}>
                <div className="best-list__row"><span>{t.title}</span><span className="muted">{t.sold} sold · {taka(t.revenue)}</span></div>
                <div className="best-list__track"><div className="best-list__bar" style={{ width: `${(t.sold / topMax) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
