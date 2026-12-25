import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { getCategories } from '../../api/catalog';
import { ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import Logo from '../Logo';
import Icon from '../ui/Icon';

function CategoryMenu() {
  const { data: categories } = useApi(getCategories, []);
  const ref = useRef(null);
  const location = useLocation();

  // Close the menu after navigating.
  useEffect(() => { if (ref.current) ref.current.open = false; }, [location]);

  return (
    <details className="cat-menu" ref={ref}>
      <summary className="btn btn--ghost cat-menu__toggle"><Icon name="menu" size={18} />Categories</summary>
      <div className="cat-menu__panel">
        {!categories?.length && <p className="cat-menu__empty">No categories yet.</p>}
        {categories?.map((cat) => (
          <div key={cat.id} className="cat-menu__group">
            <Link to={`${ROUTES.shop}?category=${cat.slug}`} className="cat-menu__parent">{cat.name}</Link>
            {cat.children.map((child) => (
              <Link key={child.id} to={`${ROUTES.shop}?category=${child.slug}`} className="cat-menu__child">{child.name}</Link>
            ))}
          </div>
        ))}
      </div>
    </details>
  );
}

function SearchBox() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const current = params.get('search') || '';

  function submit(e) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get('q').toString().trim();
    navigate(q ? `${ROUTES.shop}?search=${encodeURIComponent(q)}` : ROUTES.shop);
  }

  return (
    <form className="site-search" role="search" onSubmit={submit}>
      <Icon name="search" size={18} className="site-search__icon" />
      <label htmlFor="site-search" className="visually-hidden">Search</label>
      <input key={current} id="site-search" name="q" type="search" defaultValue={current}
        placeholder="Search products, stores or categories" className="site-search__input" />
      <button type="submit" className="site-search__btn">Search</button>
    </form>
  );
}

export default function SiteHeader() {
  const { user, logout } = useAuth();
  const { cartCount } = useShop();
  const [busy, setBusy] = useState(false);

  return (
    <>
      <div className="member-strip">
        <div className="container member-strip__inner">
          <span>Members pay less on every order. Plans from ৳199 a month.</span>
          <span className="member-strip__links">
            <Link to={ROUTES.membership} className="member-strip__cta">See membership</Link>
            <Link to={ROUTES.track}>Track an order</Link>
          </span>
        </div>
      </div>
      <header className="site-header">
        <div className="container site-header__inner">
          <Logo />
          <CategoryMenu />
          <SearchBox />
          <nav className="site-nav" aria-label="Account">
            {user?.is_staff && <Link to={ROUTES.admin} className="site-nav__text">Admin</Link>}
            {user?.is_vendor
              ? <Link to={ROUTES.vendor} className="site-nav__text">Seller center</Link>
              : <Link to={ROUTES.sell} className="site-nav__text">Sell on MultiShop</Link>}
            <Link to={ROUTES.wishlist} className="icon-btn" aria-label="Wishlist"><Icon name="heart" size={22} /></Link>
            <Link to={ROUTES.cart} className="icon-btn" aria-label={`Cart, ${cartCount} items`}>
              <Icon name="cart" size={22} />
              {cartCount > 0 && <span className="cart-count">{cartCount > 99 ? '99+' : cartCount}</span>}
            </Link>
            {user ? (
              <span className="site-nav__account">
                <Link to={ROUTES.orders} className="site-nav__hello" title="My account">Hi, {user.first_name || user.email.split('@')[0]}</Link>
                <button type="button" className="btn btn--ink btn--small" disabled={busy}
                  onClick={async () => { setBusy(true); try { await logout(); } finally { setBusy(false); } }}>
                  Log out
                </button>
              </span>
            ) : (
              <Link to={ROUTES.login} className="btn btn--ink btn--small">Log in</Link>
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
