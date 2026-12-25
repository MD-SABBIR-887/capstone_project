import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import AccountLayout from './components/account/AccountLayout';
import ShopLayout from './components/layout/ShopLayout';
import RequireAuth from './components/RequireAuth';
import SellerLayout from './components/seller/SellerLayout';
import AdminLayout from './components/admin/AdminLayout';
import AdminListingsPage from './pages/admin/AdminListingsPage';
import AdminSellersPage from './pages/admin/AdminSellersPage';
import AdminTodayPage from './pages/admin/AdminTodayPage';
import { ROUTES } from './constant';
import { AuthProvider } from './context/AuthContext';
import { ShopProvider } from './context/ShopContext';
import { useAuth } from './context/useAuth';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import AddressesPage from './pages/account/AddressesPage';
import MyMembershipPage from './pages/account/MyMembershipPage';
import MyOrdersPage from './pages/account/MyOrdersPage';
import OrderDetailPage from './pages/account/OrderDetailPage';
import ProfilePage from './pages/account/ProfilePage';
import WishlistPage from './pages/account/WishlistPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import CartPage from './pages/shop/CartPage';
import CheckoutPage from './pages/shop/CheckoutPage';
import MembershipWelcomePage from './pages/shop/MembershipWelcomePage';
import OrderPlacedPage from './pages/shop/OrderPlacedPage';
import HomePage from './pages/HomePage';
import MembershipPage from './pages/MembershipPage';
import NotFoundPage from './pages/NotFoundPage';
import ProductPage from './pages/ProductPage';
import EarningsPage from './pages/seller/EarningsPage';
import ImportExportPage from './pages/seller/ImportExportPage';
import OpenStorePage from './pages/seller/OpenStorePage';
import PayoutSetupPage from './pages/seller/PayoutSetupPage';
import ProductFormPage from './pages/seller/ProductFormPage';
import SellerDashboardPage from './pages/seller/SellerDashboardPage';
import SellerOrderDetailPage from './pages/seller/SellerOrderDetailPage';
import SellerOrdersPage from './pages/seller/SellerOrdersPage';
import SellerProductsPage from './pages/seller/SellerProductsPage';
import StoreSettingsPage from './pages/seller/StoreSettingsPage';
import ShopPage from './pages/ShopPage';
import StorePage from './pages/StorePage';
import TrackOrderPage from './pages/TrackOrderPage';

/** Log in / Create account are for guests: a logged-in user goes to the home page. */
function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to={ROUTES.home} replace /> : children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ShopProvider>
          <Routes>
            {/* Sign-in pages have their own "teal split" layout */}
            <Route path={ROUTES.login} element={<GuestOnly><LoginPage /></GuestOnly>} />
            <Route path={ROUTES.register} element={<GuestOnly><RegisterPage /></GuestOnly>} />
            <Route path={ROUTES.verifyEmail} element={<VerifyEmailPage />} />
            <Route path={ROUTES.forgotPassword} element={<ForgotPasswordPage />} />
            <Route path={ROUTES.resetPassword} element={<ResetPasswordPage />} />

            {/* Checkout has its own split layout (approved "steps + teal summary" design) */}
            <Route path={ROUTES.checkout} element={<CheckoutPage />} />

            {/* Admin: staff only, teal rail (approved design A) */}
            <Route element={<RequireAuth><AdminLayout /></RequireAuth>}>
              <Route path={ROUTES.admin} element={<AdminTodayPage />} />
              <Route path={ROUTES.adminSellers} element={<AdminSellersPage />} />
              <Route path={ROUTES.adminListings} element={<AdminListingsPage />} />
            </Route>

            {/* Seller center: teal icon rail (approved "To-do + teal rail" design); needs a login and a store */}
            <Route element={<RequireAuth><SellerLayout /></RequireAuth>}>
              <Route path={ROUTES.vendor} element={<SellerDashboardPage />} />
              <Route path={ROUTES.vendorProducts} element={<SellerProductsPage />} />
              <Route path={ROUTES.vendorProductNew} element={<ProductFormPage />} />
              <Route path={ROUTES.vendorImport} element={<ImportExportPage />} />
              <Route path="/vendor/products/:id" element={<ProductFormPage />} />
              <Route path={ROUTES.vendorOrders} element={<SellerOrdersPage />} />
              <Route path="/vendor/orders/:id" element={<SellerOrderDetailPage />} />
              <Route path={ROUTES.vendorEarnings} element={<EarningsPage />} />
              <Route path={ROUTES.vendorPayouts} element={<PayoutSetupPage />} />
              <Route path={ROUTES.vendorStore} element={<StoreSettingsPage />} />
            </Route>

            {/* Shop pages: header, footer and Ask AI */}
            <Route element={<ShopLayout />}>
              <Route path={ROUTES.home} element={<HomePage />} />
              <Route path={ROUTES.shop} element={<ShopPage />} />
              <Route path="/p/:slug" element={<ProductPage />} />
              <Route path="/stores/:slug" element={<StorePage />} />
              <Route path={ROUTES.membership} element={<MembershipPage />} />
              <Route path={ROUTES.membershipWelcome} element={<MembershipWelcomePage />} />
              <Route path={ROUTES.track} element={<TrackOrderPage />} />
              <Route path={ROUTES.cart} element={<CartPage />} />
              <Route path="/order-success/:number" element={<OrderPlacedPage />} />
              <Route path={ROUTES.sell} element={<RequireAuth><OpenStorePage /></RequireAuth>} />

              {/* My account: needs a login; teal side menu */}
              <Route element={<RequireAuth><AccountLayout /></RequireAuth>}>
                <Route path={ROUTES.account} element={<ProfilePage />} />
                <Route path={ROUTES.orders} element={<MyOrdersPage />} />
                <Route path="/account/orders/:number" element={<OrderDetailPage />} />
                <Route path={ROUTES.addresses} element={<AddressesPage />} />
                <Route path={ROUTES.wishlist} element={<WishlistPage />} />
                <Route path={ROUTES.myMembership} element={<MyMembershipPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </ShopProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
