import { Link, useSearchParams } from 'react-router-dom';

import { getCategories, getProducts } from '../api/catalog';
import ProductCard from '../components/shop/ProductCard';
import { EmptyState, ErrorState, Pagination, ProductGridSkeleton } from '../components/shop/States';
import { CONDITION_FILTERS, PAGE_SIZE, PRODUCT_SORTS, ROUTES } from '../constant';
import { useAuth } from '../context/useAuth';
import { useApi } from '../hooks/useApi';

const FILTER_KEYS = ['search', 'category', 'vendor', 'min_price', 'max_price', 'min_rating', 'members_only', 'condition', 'ordering', 'page'];

/** /shop — search, filter and sort products. Every filter lives in the URL, so results can be shared. */
export default function ShopPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || '']));
  const page = Number(filters.page) || 1;

  const { data: categories } = useApi(getCategories, []);
  const { data, error, loading, reload } = useApi(
    () => getProducts({ ...filters, page_size: PAGE_SIZE }),
    [params.toString()],
  );

  /** Change some filters; any change except the page number goes back to page 1. */
  function update(changes) {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyPrice(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    update({ min_price: form.get('min_price').toString(), max_price: form.get('max_price').toString() });
  }

  const activeCategory = categories?.flatMap((c) => [c, ...c.children]).find((c) => c.slug === filters.category);
  const hasFilters = FILTER_KEYS.some((k) => k !== 'ordering' && k !== 'page' && filters[k]);
  const base = filters.search ? `Results for “${filters.search}”` : activeCategory ? activeCategory.name : 'All products';
  const title = filters.condition === 'used' && !filters.search && !activeCategory ? 'Used & pre-owned' : base;

  return (
    <div className="container shop-page">
      <aside className="filters" aria-label="Filters">
        <div className="filters__head">
          <h2 className="filters__title">Filters</h2>
          {hasFilters && <button type="button" className="link-btn" onClick={() => setParams({})}>Clear all</button>}
        </div>

        <fieldset className="filters__group">
          <legend className="filters__legend">Category</legend>
          <label className="check"><input type="radio" name="category" checked={!filters.category}
            onChange={() => update({ category: '' })} />All categories</label>
          {categories?.map((cat) => (
            <div key={cat.id} className="filters__tree">
              <label className="check"><input type="radio" name="category" checked={filters.category === cat.slug}
                onChange={() => update({ category: cat.slug })} />{cat.name}</label>
              {cat.children.map((child) => (
                <label key={child.id} className="check check--child"><input type="radio" name="category"
                  checked={filters.category === child.slug} onChange={() => update({ category: child.slug })} />{child.name}</label>
              ))}
            </div>
          ))}
        </fieldset>

        <form className="filters__group" onSubmit={applyPrice} key={`${filters.min_price}-${filters.max_price}`}>
          <span className="filters__legend">Price (৳)</span>
          <div className="filters__price">
            <label htmlFor="f-min">Min<input id="f-min" name="min_price" type="number" min="0" inputMode="numeric" defaultValue={filters.min_price} /></label>
            <label htmlFor="f-max">Max<input id="f-max" name="max_price" type="number" min="0" inputMode="numeric" defaultValue={filters.max_price} /></label>
          </div>
          <button type="submit" className="btn btn--secondary btn--small">Apply price</button>
        </form>

        <fieldset className="filters__group">
          <legend className="filters__legend">Condition</legend>
          {CONDITION_FILTERS.map((c) => (
            <label key={c.value} className="check"><input type="radio" name="condition" checked={filters.condition === c.value}
              onChange={() => update({ condition: c.value })} />{c.label}</label>
          ))}
        </fieldset>

        <fieldset className="filters__group">
          <legend className="filters__legend">Rating</legend>
          {[['', 'Any rating'], ['4', '4 ★ and up'], ['3', '3 ★ and up']].map(([v, label]) => (
            <label key={v} className="check"><input type="radio" name="rating" checked={filters.min_rating === v}
              onChange={() => update({ min_rating: v })} />{label}</label>
          ))}
        </fieldset>

        {user?.is_member ? (
          <label className="check filters__group"><input type="checkbox" checked={filters.members_only === 'true'}
            onChange={(e) => update({ members_only: e.target.checked ? 'true' : '' })} />Members-only products</label>
        ) : (
          <p className="filters__hint">Members also see members-only products. <Link to={ROUTES.membership}>Join</Link></p>
        )}
      </aside>

      <section className="results" aria-labelledby="results-title">
        <div className="results__bar">
          <div>
            <h1 id="results-title" className="results__title">{title}</h1>
            {data && <p className="results__count">{data.count} {data.count === 1 ? 'product' : 'products'}</p>}
          </div>
          <label htmlFor="sort" className="results__sort">Sort
            <select id="sort" value={filters.ordering || '-created_at'} onChange={(e) => update({ ordering: e.target.value })}>
              {PRODUCT_SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
        </div>

        {loading && <ProductGridSkeleton count={8} />}
        {error && <ErrorState error={error} onRetry={reload} />}
        {data && !data.results.length && (
          <EmptyState icon="search" title="No products match">
            Try fewer filters or another word. {hasFilters && <button type="button" className="link-btn" onClick={() => setParams({})}>Clear all filters</button>}
          </EmptyState>
        )}
        {data?.results.length > 0 && (
          <>
            <div className="product-grid product-grid--shop">
              {data.results.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
            <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onPage={(n) => update({ page: String(n) })} />
          </>
        )}
      </section>
    </div>
  );
}
