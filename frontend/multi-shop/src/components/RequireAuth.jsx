import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { ROUTES } from '../constant';
import { useAuth } from '../context/useAuth';

/** Account pages need a login: send guests to /login and bring them back afterwards. */
export default function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="container section"><p className="muted">Loading your account…</p></div>;
  if (!user) {
    return <Navigate to={`${ROUTES.login}?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }
  return children || <Outlet />;
}
