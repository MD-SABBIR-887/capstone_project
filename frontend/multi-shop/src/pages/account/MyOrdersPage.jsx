import { useState } from 'react';
import { Link } from 'react-router-dom';

import { getOrders } from '../../api/orders';
import { EmptyState, ErrorState, Pagination } from '../../components/shop/States';
import Icon from '../../components/ui/Icon';
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONE, PAGE_SIZE, ROUTES } from '../../constant';
import { useApi } from '../../hooks/useApi';
import { shortDate, taka } from '../../utils/format';

/** /account/orders */
export default function MyOrdersPage() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(() => getOrders(page), [page]);

  return (
    <>
      <h1 className="page-title page-title--account">My orders</h1>
      {loading && <div className="skeleton skeleton--card" />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && !data.results.length && (
        <EmptyState icon="receipt" title="No orders yet">When you buy something, it shows up here. <Link to={ROUTES.shop}>Start shopping</Link></EmptyState>
      )}
      {data?.results.length > 0 && (
        <>
          <ul className="order-list">
            {data.results.map((o) => (
              <li key={o.number}>
                <Link to={ROUTES.order(o.number)} className="order-row">
                  <span className="order-row__icon"><Icon name="receipt" size={20} /></span>
                  <span className="order-row__main">
                    <strong className="mono">{o.number}</strong>
                    <span className="muted">{shortDate(o.created_at)} · {o.item_count} {o.item_count === 1 ? 'item' : 'items'} · {o.payment_method === 'cod' ? 'Cash on delivery' : 'Card'}</span>
                  </span>
                  <span className={`status status--${ORDER_STATUS_TONE[o.status] || 'primary'}`}>{ORDER_STATUS_LABELS[o.status] || o.status}</span>
                  <strong className="order-row__total">{taka(o.grand_total)}</strong>
                  <Icon name="chevronRight" size={18} className="order-row__go" />
                </Link>
              </li>
            ))}
          </ul>
          <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onPage={setPage} />
        </>
      )}
    </>
  );
}
