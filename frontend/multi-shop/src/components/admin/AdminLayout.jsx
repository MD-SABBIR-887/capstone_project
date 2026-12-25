import { useCallback } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';

import { getAdminVendors, getReportedListings } from '../../api/admin';
import { API_BASE_URL, ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';
import { useApi } from '../../hooks/useApi';
import { EmptyState } from '../shop/States';
import Icon from '../ui/Icon';

// The Django admin lives next to the API (…/api/v1 → …/admin/)
const DJANGO_ADMIN_URL = API_BASE_URL.replace(/\/api\/v\d+$/, '') + '/admin/';

/** Admin area: teal icon rail with live "to review" badges (approved design A). Staff only. */
export default function AdminLayout() {
  const { user } = useAuth();
  const staff = Boolean(user?.is_staff);
  const { data: pending, reload: reloadSellers } = useApi(
    () => (staff ? getAdminVendors({ status: 'pending', page_size: 1 }) : null), [staff], { keepPrevious: true },
  );
  const { data: open, reload: reloadListings } = useApi(
    () => (staff ? getReportedListings({ status: 'open', page_size: 1 }) : null), [staff], { keepPrevious: true },
  );
  const reloadCounts = useCallback(() => { reloadSellers(); reloadListings(); }, [reloadSellers, reloadListings]);

  if (!staff) {
    return (
      <div className="container section">
        <EmptyState icon="lock" title="Admins only">This area is for MultiShop staff. <Link to={ROUTES.home}>Go to the shop</Link></EmptyState>
      </div>
    );
  }

  const counts = { sellers: pending?.count || 0, listings: open?.count || 0 };
  const nav = [
    { to: ROUTES.admin, label: 'Today', icon: 'dashboard', end: true, badge: counts.sellers + counts.listings },
    { to: ROUTES.adminSellers, label: 'Sellers', icon: 'store', badge: counts.sellers },
    { to: ROUTES.adminListings, label: 'Listings', icon: 'flag', badge: counts.listings },
  ];

  return (
    <div className="seller admin">
      <nav className="seller-rail" aria-label="Admin">
        <Link to={ROUTES.home} className="seller-rail__logo admin-rail__logo" aria-label="MultiShop home">
          <svg width="38" height="38" viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" /><path d="M9 24V12l8 7 8-7v12" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Link>
        {nav.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `seller-rail__link${isActive ? ' seller-rail__link--on' : ''}`}>
            <Icon name={n.icon} size={22} />
            {n.label}
            {n.badge > 0 && <span className="seller-rail__badge" aria-label={`${n.badge} to review`}>{n.badge}</span>}
          </NavLink>
        ))}
        <a href={DJANGO_ADMIN_URL} className="seller-rail__link admin-rail__django" target="_blank" rel="noreferrer">
          <Icon name="gear" size={22} />Django admin
        </a>
      </nav>
      <main className="seller-main">
        <Outlet context={{ counts, reloadCounts }} />
      </main>
    </div>
  );
}
