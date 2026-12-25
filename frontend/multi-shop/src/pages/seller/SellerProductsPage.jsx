import { useState } from 'react';
import { Link } from 'react-router-dom';

import { deleteProduct, getMyProducts } from '../../api/vendor';
import { useSeller } from '../../components/seller/useSeller';
import ProductImage from '../../components/shop/ProductImage';
import { EmptyState, ErrorState, Pagination } from '../../components/shop/States';
import Icon from '../../components/ui/Icon';
import { LOW_STOCK_AT, PAGE_SIZE, PRODUCT_STATUS, ROUTES, VISIBILITY_LABELS } from '../../constant';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import { taka, usedLabel } from '../../utils/format';

const TABS = [{ value: '', label: 'All' }, { value: 'published', label: 'Published' }, { value: 'draft', label: 'Drafts' }, { value: 'archived', label: 'Archived' }];

const stockOf = (p) => (p.variants.length ? p.variants.filter((v) => v.is_active).reduce((s, v) => s + v.stock, 0) : p.stock);

/** /vendor/products — all of the seller's products, any status (FR-10, FR-11). */
export default function SellerProductsPage() {
  const { store, reloadStore } = useSeller();
  const { notify } = useShop();
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState(null);
  const { data, error, loading, reload } = useApi(() => getMyProducts({ status, search, page }), [status, search, page]);

  async function remove(p) {
    try {
      const res = await deleteProduct(p.id);
      notify(res?.status === 'archived' ? `“${p.title}” has orders, so it was archived instead of deleted.` : `“${p.title}” deleted.`);
      setConfirm(null);
      reload();
      reloadStore();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title page-title--account">Products</h1>
          {store.listing_limit != null && (
            <p className="muted">{store.active_listings} of {store.listing_limit} published listings used. The limit goes away after your first completed orders.</p>
          )}
        </div>
        <span className="page-head__actions">
          <Link to={ROUTES.vendorImport} className="btn btn--secondary btn--small"><Icon name="csv" size={18} />Import / export</Link>
          <Link to={ROUTES.vendorProductNew} className="btn btn--primary btn--small"><Icon name="plus" size={18} />Add product</Link>
        </span>
      </div>

      <div className="list-tools">
        <div className="tabs tabs--compact" role="tablist" aria-label="Product status">
          {TABS.map((t) => (
            <button key={t.value} type="button" role="tab" aria-selected={status === t.value}
              className={`tab${status === t.value ? ' tab--active' : ''}`} onClick={() => { setStatus(t.value); setPage(1); }}>{t.label}</button>
          ))}
        </div>
        <form className="site-search list-tools__search" role="search" onSubmit={(e) => { e.preventDefault(); setSearch(new FormData(e.currentTarget).get('q').toString().trim()); setPage(1); }}>
          <Icon name="search" size={18} className="site-search__icon" />
          <label htmlFor="sp-search" className="visually-hidden">Search your products</label>
          <input id="sp-search" name="q" type="search" placeholder="Title or SKU" className="site-search__input" defaultValue={search} />
          <button type="submit" className="site-search__btn">Search</button>
        </form>
      </div>

      {loading && <div className="skeleton skeleton--card" />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && !data.results.length && (
        <EmptyState icon="bag" title={search || status ? 'No products match' : 'No products yet'}>
          {search || status ? 'Try another word or tab.' : <>Add your first product: only a title, price, stock and category are needed. <Link to={ROUTES.vendorProductNew}>Add product</Link></>}
        </EmptyState>
      )}
      {data?.results.length > 0 && (
        <div className="table-box">
          <table className="data-table">
            <thead><tr><th>Product</th><th>Status</th><th className="num">Price</th><th className="num">Stock</th><th>Shown to</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {data.results.map((p) => {
                const stock = stockOf(p);
                const st = PRODUCT_STATUS[p.status];
                return (
                  <tr key={p.id}>
                    <td>
                      <Link to={ROUTES.vendorProduct(p.id)} className="product-cell">
                        <ProductImage src={p.images[0]?.image} alt="" ratio="1 / 1" iconSize={22} className="product-cell__img" />
                        <span><strong>{p.title}</strong><span className="muted">{usedLabel(p.condition) ? `${usedLabel(p.condition)} · ` : ''}{p.sku ? `SKU ${p.sku}` : 'No SKU'}{p.variants.length ? ` · ${p.variants.length} options` : ''}</span></span>
                      </Link>
                    </td>
                    <td><span className={`status status--${st.tone}`}>{st.label}</span></td>
                    <td className="num">{taka(p.price)}{p.member_price && <span className="muted block">Members {taka(p.member_price)}</span>}</td>
                    <td className={`num${stock <= LOW_STOCK_AT ? ' stock-low' : ''}`}>{stock}</td>
                    <td>{VISIBILITY_LABELS[p.visibility]}</td>
                    <td className="row-actions">
                      {confirm === p.id ? (
                        <>
                          <button type="button" className="link-btn link-btn--danger" onClick={() => remove(p)}>Delete</button>
                          <button type="button" className="link-btn" onClick={() => setConfirm(null)}>Keep</button>
                        </>
                      ) : (
                        <>
                          <Link to={ROUTES.vendorProduct(p.id)}>Edit</Link>
                          <button type="button" className="link-btn link-btn--muted" onClick={() => setConfirm(p.id)} aria-label={`Delete ${p.title}`}><Icon name="trash" size={17} /></button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onPage={setPage} />}
    </>
  );
}
