import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { getProduct, getProductReviews, reportProduct } from '../api/catalog';
import PriceTag from '../components/shop/PriceTag';
import ProductImage from '../components/shop/ProductImage';
import Stars from '../components/shop/Stars';
import { EmptyState, ErrorState } from '../components/shop/States';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import Icon from '../components/ui/Icon';
import { PRODUCT_CONDITIONS, REPORT_REASONS, ROUTES } from '../constant';
import { useAuth } from '../context/useAuth';
import { useShop } from '../context/useShop';
import { useApi } from '../hooks/useApi';
import { saving, shortDate, taka, usedLabel } from '../utils/format';
import NotFoundPage from './NotFoundPage';

const MAX_QTY = 99;

function Gallery({ product }) {
  const [index, setIndex] = useState(0);
  const images = product.images;
  const current = images[index];
  return (
    <div className="gallery">
      <ProductImage src={current?.image} alt={current?.alt_text || product.title} ratio="1 / 1" iconSize={120} className="gallery__main" />
      {images.length > 1 && (
        <div className="gallery__thumbs">
          {images.map((img, i) => (
            <button key={img.id} type="button" className={`gallery__thumb${i === index ? ' gallery__thumb--active' : ''}`}
              onClick={() => setIndex(i)} aria-label={`Show picture ${i + 1}`} aria-pressed={i === index}>
              <img src={img.image} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BuyBox({ product }) {
  const { addItem, isWished, toggleWish, chat } = useShop();
  const variants = product.variants;
  const firstInStock = variants.find((v) => v.stock > 0);
  const [variantId, setVariantId] = useState(firstInStock?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const variant = variants.find((v) => v.id === variantId) || null;
  const source = variant || product; // price + stock come from the chosen size, if any
  const stock = variant ? variant.stock : product.stock;
  const needsVariant = variants.length > 0 && !variant;
  const wished = isWished(product.id);
  const youSave = saving(source.price, source.your_price);

  async function add() {
    setError('');
    setAdding(true);
    try {
      await addItem(product, variant?.id ?? null, quantity);
    } catch (err) {
      setError(err.fields.quantity || err.fields.variant_id || err.message);
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="buy-box">
      <div className="buy-box__store">
        <Link to={ROUTES.store(product.store.slug)}>{product.store.name}</Link>
        <Stars value={product.rating_avg} count={product.review_count} />
      </div>
      <h1 className="buy-box__title">{product.title}</h1>
      {product.visibility === 'members_only' && (
        <span className="badge badge--member"><Icon name="lock" size={12} strokeWidth={2.4} />Members-only product</span>
      )}
      {usedLabel(product.condition) ? (
        <div className="condition-box">
          <span className="badge badge--used">{usedLabel(product.condition)}</span>
          <span>{PRODUCT_CONDITIONS.find((c) => c.value === product.condition)?.hint}.</span>
          {product.condition_note && <p className="condition-box__note"><strong>Seller’s note:</strong> {product.condition_note}</p>}
        </div>
      ) : (
        <span className="condition-new">Condition: New</span>
      )}

      <PriceTag price={source.price} memberPrice={source.member_price} yourPrice={source.your_price} size="lg" />
      {youSave > 0 && <p className="buy-box__save">You save {taka(youSave)} on each one as a member.</p>}
      {youSave === 0 && source.member_price && Number(source.member_price) < Number(source.price) && (
        <p className="buy-box__save buy-box__save--hint">
          <Link to={ROUTES.membership}>Join membership</Link> to pay {taka(source.member_price)}.
        </p>
      )}

      {variants.length > 0 && (
        <fieldset className="variants">
          <legend className="variants__label">Option: <strong>{variant?.name || 'choose one'}</strong></legend>
          <div className="variants__list">
            {variants.map((v) => (
              <button key={v.id} type="button" disabled={v.stock === 0} aria-pressed={v.id === variantId}
                className={`variant${v.id === variantId ? ' variant--active' : ''}`}
                onClick={() => { setVariantId(v.id); setQuantity(1); setError(''); }}>
                {v.name}{v.stock === 0 && <span className="visually-hidden"> (sold out)</span>}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="buy-box__row">
        <div className="qty" role="group" aria-label="Quantity">
          <button type="button" className="qty__btn" onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1} aria-label="One less">−</button>
          <span className="qty__value" aria-live="polite">{quantity}</span>
          <button type="button" className="qty__btn" onClick={() => setQuantity((q) => Math.min(stock, MAX_QTY, q + 1))}
            disabled={quantity >= Math.min(stock, MAX_QTY)} aria-label="One more">+</button>
        </div>
        <Button onClick={add} loading={adding} disabled={stock <= 0 || needsVariant}>
          <Icon name="cart" size={20} />{stock <= 0 ? 'Sold out' : 'Add to cart'}
        </Button>
        <button type="button" className={`icon-btn icon-btn--boxed${wished ? ' icon-btn--active' : ''}`}
          onClick={() => toggleWish(product)} aria-pressed={wished}
          aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}>
          <Icon name="heart" size={22} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      <p className={`buy-box__stock${stock > 0 && stock <= 5 ? ' buy-box__stock--low' : ''}`}>
        {stock <= 0 ? 'Out of stock' : stock <= 5 ? `Only ${stock} left` : 'In stock'}
        {product.sku && <span> · SKU {variant?.sku || product.sku}</span>}
      </p>

      <ul className="buy-box__facts">
        <li><Icon name="truck" size={18} />Delivery fee is set by the seller and shown at checkout.</li>
        <li><Icon name="check" size={18} strokeWidth={2.2} />Cash on delivery or card. Returns within 7 days of delivery.</li>
      </ul>

      <button type="button" className="ask-link" onClick={() => chat.ask(`Is ${product.store.name} a good seller?`)}>
        <Icon name="chat" size={18} />Ask AI about {product.store.name}
      </button>
    </div>
  );
}

function Reviews({ slug, product }) {
  const [ordering, setOrdering] = useState('-created_at');
  const [page, setPage] = useState(1);
  const { data, error, loading } = useApi(() => getProductReviews(slug, { ordering, page }), [slug, ordering, page]);

  return (
    <section className="section" aria-labelledby="reviews-title">
      <div className="section__head">
        <h2 id="reviews-title" className="section__title">Reviews</h2>
        <label htmlFor="review-sort" className="results__sort">Sort
          <select id="review-sort" value={ordering} onChange={(e) => { setOrdering(e.target.value); setPage(1); }}>
            <option value="-created_at">Newest</option>
            <option value="-rating">Highest rated</option>
          </select>
        </label>
      </div>
      <div className="reviews-summary">
        <span className="reviews-summary__score">{Number(product.rating_avg).toFixed(1)}</span>
        <span>
          <Stars value={product.rating_avg} count={product.review_count} />
          <span className="reviews-summary__note">Only buyers whose order was delivered can review.</span>
        </span>
      </div>
      {loading && <p className="muted">Loading reviews…</p>}
      {error && <ErrorState error={error} />}
      {data && !data.results.length && <EmptyState icon="star" title="No reviews yet">Buyers can review after delivery.</EmptyState>}
      {data?.results.length > 0 && (
        <ul className="review-list">
          {data.results.map((r) => (
            <li key={r.id} className="review">
              <div className="review__head">
                <span className="review__stars" aria-label={`${r.rating} out of 5`}>{'★'.repeat(r.rating)}<span className="review__stars-off">{'★'.repeat(5 - r.rating)}</span></span>
                <span className="review__by">{r.customer_name} · {shortDate(r.created_at)}</span>
              </div>
              {r.text && <p className="review__text">{r.text}</p>}
            </li>
          ))}
        </ul>
      )}
      {data?.next && <button type="button" className="btn btn--secondary" onClick={() => setPage((p) => p + 1)}>Show more reviews</button>}
      {page > 1 && <button type="button" className="link-btn" onClick={() => setPage(1)}>Back to the first reviews</button>}
    </section>
  );
}

function ReportListing({ slug }) {
  const { user } = useAuth();
  const { goToLogin } = useShop();
  const [reason, setReason] = useState(REPORT_REASONS[0].value);
  const [details, setDetails] = useState('');
  const [status, setStatus] = useState({ tone: '', text: '' });
  const [sending, setSending] = useState(false);

  async function send(e) {
    e.preventDefault();
    setSending(true);
    try {
      await reportProduct(slug, reason, details.trim());
      setStatus({ tone: 'success', text: 'Thank you. Our team will review this listing.' });
    } catch (err) {
      setStatus({ tone: 'error', text: err.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <details className="report">
      <summary className="report__toggle"><Icon name="flag" size={16} />Report this listing</summary>
      {!user ? (
        <p className="muted">Please <button type="button" className="link-btn" onClick={goToLogin}>log in</button> to report a listing.</p>
      ) : status.tone === 'success' ? (
        <Alert tone="success">{status.text}</Alert>
      ) : (
        <form className="report__form" onSubmit={send}>
          <label htmlFor="report-reason" className="field__label">What is wrong?</label>
          <select id="report-reason" value={reason} onChange={(e) => setReason(e.target.value)} className="select">
            {REPORT_REASONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <label htmlFor="report-details" className="field__label">Details (optional)</label>
          <textarea id="report-details" rows={3} maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} className="textarea" />
          {status.tone === 'error' && <Alert tone="error">{status.text}</Alert>}
          <Button type="submit" variant="secondary" loading={sending}>Send report</Button>
        </form>
      )}
    </details>
  );
}

/** /p/:slug — members-only products give 404 to everyone else (FR-21). */
export default function ProductPage() {
  const { slug } = useParams();
  const { data: product, error, loading, reload } = useApi(() => getProduct(slug), [slug]);

  if (error?.status === 404) return <NotFoundPage what="product" />;

  return (
    <div className="container product-page">
      {loading && <div className="product-page__layout"><div className="skeleton skeleton--square" /><div className="skeleton skeleton--block" /></div>}
      {error && <ErrorState error={error} onRetry={reload} />}
      {product && (
        <>
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to={ROUTES.shop}>Shop</Link><span aria-hidden="true">/</span>
            <Link to={`${ROUTES.shop}?category=${product.category.slug}`}>{product.category.name}</Link>
            <span aria-hidden="true">/</span><span aria-current="page">{product.title}</span>
          </nav>
          <div className="product-page__layout">
            <Gallery key={`g-${product.id}`} product={product} />
            {/* key: start fresh (size, quantity) when moving to another product */}
            <BuyBox key={product.id} product={product} />
          </div>
          {product.description && (
            <section className="section">
              <h2 className="section__title">About this product</h2>
              <p className="product-page__description">{product.description}</p>
            </section>
          )}
          <Reviews key={slug} slug={slug} product={product} />
          <ReportListing slug={slug} />
        </>
      )}
    </div>
  );
}
