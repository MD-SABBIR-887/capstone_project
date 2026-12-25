import { Outlet } from 'react-router-dom';

import ChatWidget from '../chat/ChatWidget';
import SiteFooter from './SiteFooter';
import SiteHeader from './SiteHeader';

/** Header + page + footer + Ask AI, shared by every public page (a route layout). */
export default function ShopLayout() {
  return (
    <div className="shop">
      <SiteHeader />
      <main className="shop__main" id="main">
        <Outlet />
      </main>
      <SiteFooter />
      <ChatWidget />
    </div>
  );
}
