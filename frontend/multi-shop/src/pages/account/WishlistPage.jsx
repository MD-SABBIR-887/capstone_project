import { Link } from 'react-router-dom';

import { getWishlist } from '../../api/cart';
import ProductCard from '../../components/shop/ProductCard';
import { EmptyState, ErrorState, ProductGridSkeleton } from '../../components/shop/States';
import { ROUTES } from '../../constant';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';

/** /account/wishlist — saved products (FR-40). Tapping a heart removes the card at once. */
export default function WishlistPage() {
  const { isWished, wishLoaded } = useShop();
  const { data, error, loading, reload } = useApi(getWishlist, []);
  // Once the hearts are loaded, a product un-hearted on this page disappears at once.
  const products = (data || []).filter((p) => !wishLoaded || isWished(p.id));

  return (
    <>
      <h1 className="page-title page-title--account">Wishlist</h1>
      {loading && <ProductGridSkeleton count={3} />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && !products.length && (
        <EmptyState icon="heart" title="Nothing saved yet">Tap the heart on any product to save it here. <Link to={ROUTES.shop}>Browse products</Link></EmptyState>
      )}
      {products.length > 0 && (
        <div className="product-grid product-grid--shop">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </>
  );
}
