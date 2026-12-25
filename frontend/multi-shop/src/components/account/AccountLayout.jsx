import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';

import { ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';
import Icon from '../ui/Icon';

const LINKS = [
  { to: ROUTES.orders, label: 'My orders', icon: 'receipt' },
  { to: ROUTES.account, label: 'Profile & password', icon: 'user', end: true },
  { to: ROUTES.addresses, label: 'Addresses', icon: 'pin' },
  { to: ROUTES.wishlist, label: 'Wishlist', icon: 'heart' },
  { to: ROUTES.myMembership, label: 'Membership', icon: 'star' },
];

/** Account pages: teal side menu (approved design) + the page. On phones the menu becomes a scrolling row. */
export default function AccountLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await logout();
      navigate(ROUTES.home);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container account">
      <aside className="account-menu" aria-label="My account">
        <div className="account-menu__who">
          <span className="account-menu__avatar" aria-hidden="true">
            {user.avatar ? <img src={user.avatar} alt="" /> : (user.first_name || user.email)[0].toUpperCase()}
          </span>
          <span className="account-menu__name">
            <strong>{user.first_name ? `${user.first_name} ${user.last_name}`.trim() : 'My account'}</strong>
            <span>{user.email}</span>
          </span>
        </div>
        {user.is_member && <span className="badge badge--member account-menu__member">Member</span>}
        <nav className="account-menu__links">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `account-menu__link${isActive ? ' account-menu__link--on' : ''}`}>
              <Icon name={l.icon} size={19} />{l.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="account-menu__logout" onClick={handleLogout} disabled={busy}>
          <Icon name="logout" size={19} />Log out
        </button>
      </aside>
      <section className="account-main">
        <Outlet />
      </section>
    </div>
  );
}
