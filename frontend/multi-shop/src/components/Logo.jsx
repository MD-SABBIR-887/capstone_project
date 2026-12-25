import { Link } from 'react-router-dom';

import { BRAND, ROUTES } from '../constant';

/** tone="light" for dark/teal backgrounds, "dark" for white ones. */
export default function Logo({ tone = 'dark' }) {
  return (
    <Link to={ROUTES.home} className={`logo logo--${tone}`} aria-label={`${BRAND.name} home`}>
      <svg width="36" height="36" viewBox="0 0 34 34" aria-hidden="true" className="logo__mark">
        <rect width="34" height="34" rx="9" />
        <path d="M9 24V12l8 7 8-7v12" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="logo__name">{BRAND.name}</span>
    </Link>
  );
}
