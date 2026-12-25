import { BRAND } from '../../constant';
import Logo from '../Logo';

const DEFAULT_POINTS = [
  "Follow every seller's package on one page",
  'Saved addresses for one-page checkout',
  'Open your own store in one form',
];

function Check() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" strokeWidth="2.4" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" className="auth-panel__check">
      <path d="M5 12l5 5 9-10" />
    </svg>
  );
}

/** "Teal split" layout (design option 1): brand panel on the left, the form on the right. */
export default function AuthLayout({
  panelTitle = 'Your orders, wishlist and member prices are waiting.',
  points = DEFAULT_POINTS,
  children,
}) {
  return (
    <div className="auth">
      <aside className="auth-panel">
        <Logo tone="light" />
        <div className="auth-panel__body">
          <p className="auth-panel__title">{panelTitle}</p>
          <ul className="auth-panel__points">
            {points.map((point) => (
              <li key={point}><Check />{point}</li>
            ))}
          </ul>
        </div>
        <p className="auth-panel__note">{BRAND.tagline}</p>
      </aside>
      <main className="auth-main">
        <div className="auth-main__inner">{children}</div>
      </main>
    </div>
  );
}
