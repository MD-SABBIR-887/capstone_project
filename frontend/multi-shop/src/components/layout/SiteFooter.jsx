import { Link } from 'react-router-dom';

import { BRAND, ROUTES } from '../../constant';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <span className="site-footer__name">{BRAND.name}</span>
          <span>{BRAND.tagline}</span>
        </div>
        <nav className="site-footer__links" aria-label="Footer">
          <Link to={ROUTES.shop}>Shop</Link>
          <Link to={ROUTES.track}>Track an order</Link>
          <Link to={ROUTES.membership}>Membership</Link>
          <Link to={ROUTES.sell}>Sell on {BRAND.name}</Link>
        </nav>
      </div>
    </footer>
  );
}
