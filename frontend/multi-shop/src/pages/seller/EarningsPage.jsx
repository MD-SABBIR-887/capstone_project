import { Link } from 'react-router-dom';

import { getEarnings } from '../../api/vendor';
import { useSeller } from '../../components/seller/useSeller';
import { EmptyState, ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import { ROUTES } from '../../constant';
import { useApi } from '../../hooks/useApi';
import { commissionText, shortDate, taka } from '../../utils/format';

const PAYOUT_STATUS = {
  pending: { label: 'On the way', tone: 'member' },
  paid: { label: 'Paid', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
  reversed: { label: 'Reversed', tone: 'danger' },
};

/** /vendor/earnings — pending vs paid out, and every payout (FR-35). */
export default function EarningsPage() {
  const { store, approved } = useSeller();
  const { data, error, loading, reload } = useApi(() => (approved ? getEarnings() : null), [approved]);

  if (!approved) return <EmptyState icon="cash" title="Earnings open after approval">You will see your money here once you start selling.</EmptyState>;
  if (loading) return <div className="skeleton skeleton--card" />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  return (
    <>
      <h1 className="page-title page-title--account">Earnings & payouts</h1>
      {data.on_hold_reason && (
        <Alert tone="info">Payouts are on hold: {data.on_hold_reason} <Link to={ROUTES.vendorPayouts}>Set up payouts</Link></Alert>
      )}
      <div className="result-tiles">
        <div className="money-box money-box--pending money-box--large"><span>Pending earnings</span><strong>{taka(data.pending)}</strong><small>Sold, not paid out yet</small></div>
        <div className="money-box money-box--paid money-box--large"><span>Paid out</span><strong>{taka(data.paid_out)}</strong><small>Sent to your account</small></div>
      </div>
      <section className="panel">
        <h2 className="panel__title">How you get paid</h2>
        <ol className="steps-list">
          <li>The buyer pays (by card, or cash to the courier).</li>
          <li>After delivery there is a 7-day return window.</li>
          <li>Then we send your earning: items + delivery fee{Number(store.commission_rate) > 0 ? ` − ${commissionText(store.commission_rate)} on the items` : ' (no commission is taken right now)'}.</li>
          <li>The commission rate is set by MultiShop. Each order keeps the rate it was placed with.</li>
        </ol>
      </section>
      <section className="panel">
        <h2 className="panel__title">Payouts</h2>
        {!data.payouts.length ? (
          <p className="muted">No payouts yet. Your first one is sent 7 days after your first delivered order.</p>
        ) : (
          <div className="table-box">
            <table className="data-table">
              <thead><tr><th>Date</th><th>Order</th><th>Status</th><th>Method</th><th className="num">Amount</th></tr></thead>
              <tbody>
                {data.payouts.map((p) => {
                  const st = PAYOUT_STATUS[p.status] || PAYOUT_STATUS.pending;
                  return (
                    <tr key={p.id}>
                      <td>{shortDate(p.paid_at || p.created_at)}</td>
                      <td><Link to={ROUTES.vendorOrder(p.vendor_order_id)} className="mono">{p.order_number}</Link></td>
                      <td><span className={`status status--${st.tone}`}>{st.label}</span></td>
                      <td>{p.method === 'stripe' ? 'Stripe' : 'Bank / mobile wallet'}</td>
                      <td className="num strong">{taka(p.amount)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
