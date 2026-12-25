import { Link, Navigate, NavLink, Outlet } from 'react-router-dom';

import { getMyStore, getVendorOrders } from '../../api/vendor';
import { ROUTES, TO_SHIP_STATUSES } from '../../constant';
import { useApi } from '../../hooks/useApi';
import ChatWidget from '../chat/ChatWidget';
import { ErrorState } from '../shop/States';
import Alert from '../ui/Alert';
import Icon from '../ui/Icon';

const NAV = [
  { to: ROUTES.vendor, label: 'Today', icon: 'dashboard', end: true },
  { to: ROUTES.vendorOrders, label: 'Orders', icon: 'receipt', badge: true },
  { to: ROUTES.vendorProducts, label: 'Products', icon: 'bag', end: true },
  { to: ROUTES.vendorImport, label: 'CSV', icon: 'csv' },
  { to: ROUTES.vendorEarnings, label: 'Earnings', icon: 'cash' },
  { to: ROUTES.vendorPayouts, label: 'Payouts', icon: 'bank' },
  { to: ROUTES.vendorStore, label: 'Store', icon: 'store' },
];

const STATUS_NOTE = {
  pending: 'Your store is waiting for approval. You can prepare products as drafts; orders and payouts open once it is approved.',
  rejected: 'Your store was not approved.',
  suspended: 'Your store is suspended, so buyers cannot see your products right now.',
};

/** Seller center: teal icon rail (approved "To-do + teal rail" design) + store bar + the page. */
export default function SellerLayout() {
  const { data: store, error, reload } = useApi(getMyStore, [], { keepPrevious: true });
  const approved = store?.status === 'approved';
  const { data: open, reload: reloadBadge } = useApi(() => (approved ? getVendorOrders({ page_size: 100 }) : null), [approved], { keepPrevious: true });
  const toShip = (open?.results || []).filter((o) => TO_SHIP_STATUSES.includes(o.status)).length;

  if (error?.status === 403) return <Navigate to={ROUTES.sell} replace />; // no store yet
  if (error) return <div className="container section"><ErrorState error={error} onRetry={reload} /></div>;

  return (
    <div className="seller">
      <nav className="seller-rail" aria-label="Seller center">
        <Link to={ROUTES.home} className="seller-rail__logo" aria-label="MultiShop home">
          <svg width="38" height="38" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" /><path d="M9 24V12l8 7 8-7v12" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `seller-rail__link${isActive ? ' seller-rail__link--on' : ''}`}>
            <Icon name={n.icon} size={22} />
            {n.label}
            {n.badge && toShip > 0 && <span className="seller-rail__badge" aria-label={`${toShip} to ship`}>{toShip}</span>}
          </NavLink>
        ))}
      </nav>

      <main className="seller-main">
        {!store ? (
          <div className="skeleton skeleton--block" />
        ) : (
          <>
            <header className="seller-bar">
              <span className="seller-bar__who">
                <span className="seller-bar__logo" aria-hidden="true">
                  {store.logo ? <img src={store.logo} alt="" /> : store.store_name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2)}
                </span>
                <span className="seller-bar__name">
                  <strong>{store.store_name}</strong>
                  <span>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} · {store.status === 'approved' ? 'Approved' : store.status} · {Number(store.rating_avg).toFixed(1)} ★</span>
                </span>
              </span>
              <span className="seller-bar__actions">
                {approved && <Link to={ROUTES.store(store.slug)} className="btn btn--secondary btn--small">View store</Link>}
                <Link to={ROUTES.vendorProductNew} className="btn btn--primary btn--small">+ Add product</Link>
              </span>
            </header>
            {!approved && (
              <Alert tone={store.status === 'pending' ? 'info' : 'error'}>
                {STATUS_NOTE[store.status]}{store.status_reason && ` Reason: ${store.status_reason}`}
              </Alert>
            )}
            <Outlet context={{ store, reloadStore: reload, approved, toShip, reloadBadge }} />
          </>
        )}
      </main>
      <ChatWidget />
    </div>
  );
}
