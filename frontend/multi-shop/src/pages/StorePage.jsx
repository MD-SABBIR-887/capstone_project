import { useState } from 'react';
import { useParams } from 'react-router-dom';

import { getProducts, getStore, getStoreReviews } from '../api/catalog';
import ProductCard from '../components/shop/ProductCard';
import Stars from '../components/shop/Stars';
import { EmptyState, ErrorState, Pagination, ProductGridSkeleton } from '../components/shop/States';
import Icon from '../components/ui/Icon';
import { PAGE_SIZE, PRODUCT_SORTS } from '../constant';
import { useShop } from '../context/useShop';
import { useApi } from '../hooks/useApi';
import { shortDate } from '../utils/format';
import NotFoundPage from './NotFoundPage';

function StoreProducts({ slug }) {
  const [ordering, setOrdering] = useState('-created_at');
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(
    () => getProducts({ vendor: slug, ordering, page, page_size: PAGE_SIZE }), [slug, ordering, page],
  );
  return (
    <>
      <div className="results__bar">
        <p className="results__count">{data ? `${data.count} products` : ' '}</p>
        <label htmlFor="store-sort" className="results__sort">Sort
          <select id="store-sort" value={ordering} onChange={(e) => { setOrdering(e.target.value); setPage(1); }}>
            {PRODUCT_SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
      </div>
      {loading && <ProductGridSkeleton count={4} />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && !data.results.length && <EmptyState title="No products yet">This store has not listed anything yet.</EmptyState>}
      {data?.results.length > 0 && (
        <>
          <div className="product-grid">{data.results.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onPage={setPage} />
        </>
      )}
    </>
  );
}

function StoreReviews({ slug }) {
  const [page, setPage] = useState(1);
  const { data, error, loading } = useApi(() => getStoreReviews(slug, { page }), [slug, page]);
  return (
    <>
      {loading && <p className="muted">Loading reviews…</p>}
      {error && <ErrorState error={error} />}
      {data && !data.results.length && (
        <EmptyState icon="star" title="No seller reviews yet">Buyers rate the seller after their order is delivered.</EmptyState>
      )}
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
      {data && <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onPage={setPage} />}
    </>
  );
}

/** /stores/:slug — public store page with products and seller reviews (FR-8, FR-55). */
export default function StorePage() {
  const { slug } = useParams();
  const { chat } = useShop();
  const [tab, setTab] = useState('products');
  const { data: store, error, loading, reload } = useApi(() => getStore(slug), [slug]);

  if (error?.status === 404) return <NotFoundPage what="store" />;
  if (loading) return <div className="container section"><div className="skeleton skeleton--banner" /></div>;
  if (error) return <div className="container section"><ErrorState error={error} onRetry={reload} /></div>;

  const initials = store.store_name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2);

  return (
    <>
      <section className="store-hero">
        {store.banner && <img src={store.banner} alt="" className="store-hero__banner" />}
        <div className="container store-hero__inner">
          {store.logo
            ? <img src={store.logo} alt={`${store.store_name} logo`} className="store-hero__logo" />
            : <span className="store-hero__logo store-hero__logo--initials" aria-hidden="true">{initials}</span>}
          <div className="store-hero__text">
            <h1 className="store-hero__name">{store.store_name}</h1>
            <p className="store-hero__meta">
              <Stars value={store.rating_avg} count={store.review_count} /> seller rating · {store.product_count} products · on MultiShop since {shortDate(store.joined)}
            </p>
            {store.description && <p className="store-hero__about">{store.description}</p>}
          </div>
          <button type="button" className="btn btn--on-primary" onClick={() => chat.ask(`Is ${store.store_name} a good seller?`)}>
            <Icon name="chat" size={18} />Ask AI about this seller
          </button>
        </div>
      </section>

      <div className="container section">
        <div className="tabs" role="tablist" aria-label="Store">
          <button type="button" role="tab" aria-selected={tab === 'products'} className={`tab${tab === 'products' ? ' tab--active' : ''}`}
            onClick={() => setTab('products')}>Products</button>
          <button type="button" role="tab" aria-selected={tab === 'reviews'} className={`tab${tab === 'reviews' ? ' tab--active' : ''}`}
            onClick={() => setTab('reviews')}>Seller reviews ({store.review_count})</button>
        </div>
        {tab === 'products' ? <StoreProducts slug={slug} /> : <StoreReviews slug={slug} />}
      </div>
    </>
  );
}
