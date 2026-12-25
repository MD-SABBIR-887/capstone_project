import { Link } from 'react-router-dom';

import { ROUTES } from '../../constant';
import { useShop } from '../../context/useShop';
import { usedLabel } from '../../utils/format';
import Icon from '../ui/Icon';
import PriceTag from './PriceTag';
import ProductImage from './ProductImage';
import Stars from './Stars';

/** One product in a grid (shape of an item in GET products/). */
export default function ProductCard({ product }) {
  const { isWished, toggleWish } = useShop();
  const wished = isWished(product.id);

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link to={ROUTES.product(product.slug)} tabIndex={-1} aria-hidden="true">
          <ProductImage src={product.image} alt="" />
        </Link>
        <button
          type="button"
          className={`icon-btn icon-btn--float${wished ? ' icon-btn--active' : ''}`}
          onClick={() => toggleWish(product)}
          aria-label={wished ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          aria-pressed={wished}
        >
          <Icon name="heart" fill={wished ? 'currentColor' : 'none'} />
        </button>
        {product.visibility === 'members_only' && (
          <span className="badge badge--member product-card__flag"><Icon name="lock" size={12} strokeWidth={2.4} />Members only</span>
        )}
        {!product.in_stock && <span className="badge badge--muted product-card__flag">Sold out</span>}
        {usedLabel(product.condition) && <span className="badge badge--used product-card__condition">{usedLabel(product.condition)}</span>}
      </div>
      <div className="product-card__body">
        <div className="product-card__meta">
          <Link to={ROUTES.store(product.store.slug)} className="product-card__store">{product.store.name}</Link>
          <Stars value={product.rating_avg} count={product.review_count} compact />
        </div>
        <h3 className="product-card__title">
          <Link to={ROUTES.product(product.slug)}>{product.title}</Link>
        </h3>
        <PriceTag price={product.price} memberPrice={product.member_price} yourPrice={product.your_price} />
      </div>
    </article>
  );
}
