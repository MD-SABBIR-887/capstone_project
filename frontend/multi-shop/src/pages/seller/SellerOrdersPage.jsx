import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { getVendorOrders } from '../../api/vendor';
import { useSeller } from '../../components/seller/useSeller';
import { EmptyState, ErrorState, Pagination } from '../../components/shop/States';
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONE, PAGE_SIZE, ROUTES, VENDOR_ORDER_TABS } from '../../constant';
import { useApi } from '../../hooks/useApi';
import { shortDate, taka } from '../../utils/format';

/** /vendor/orders?status=paid — the seller's part of each order (FR-28). */
export default function SellerOrdersPage() {
  const { approved } = useSeller();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(() => (approved ? getVendorOrders({ status, page }) : null), [approved, status, page]);

  if (!approved) return <EmptyState icon="receipt" title="Orders open after approval">Buyers can order once your store is approved.</EmptyState>;

  return (
    <>
      <h1 className="page-title page-title--account">Orders</h1>
      <div className="tabs tabs--compact tabs--scroll" role="tablist" aria-label="Order status">
        {VENDOR_ORDER_TABS.map((t) => (
          <button key={t.value} type="button" role="tab" aria-selected={status === t.value} className={`tab${status === t.value ? ' tab--active' : ''}`}
            onClick={() => { setParams(t.value ? { status: t.value } : {}); setPage(1); }}>{t.label}</button>
        ))}
      </div>
      {loading && <div className="skeleton skeleton--card" />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && !data.results.length && <EmptyState icon="receipt" title="No orders here">{status ? 'Try another tab.' : 'New orders show up here.'}</EmptyState>}
      {data?.results.length > 0 && (
        <div className="table-box">
          <table className="data-table">
            <thead><tr><th>Order</th><th>Buyer</th><th>Status</th><th>Payment</th><th className="num">Items</th><th className="num">Your earning</th></tr></thead>
            <tbody>
              {data.results.map((o) => (
                <tr key={o.id}>
                  <td><Link to={ROUTES.vendorOrder(o.id)} className="mono strong">{o.order_number}</Link><span className="muted block">{shortDate(o.created_at)}</span></td>
                  <td>{o.customer_name}</td>
                  <td><span className={`status status--${ORDER_STATUS_TONE[o.status] || 'primary'}`}>{ORDER_STATUS_LABELS[o.status]}</span></td>
                  <td>{o.payment_method === 'cod' ? 'Cash' : 'Card'}</td>
                  <td className="num">{o.item_count}</td>
                  <td className="num strong">{taka(o.vendor_earning)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onPage={setPage} />}
    </>
  );
}
