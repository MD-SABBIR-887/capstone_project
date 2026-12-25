import Icon from '../ui/Icon';

/** Grey placeholder cards while a product grid loads. */
export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="product-card product-card--skeleton">
          <div className="skeleton skeleton--media" />
          <div className="product-card__body">
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon = 'bag', title, children }) {
  return (
    <div className="empty">
      <span className="empty__icon"><Icon name={icon} size={28} /></span>
      <h3 className="empty__title">{title}</h3>
      {children && <div className="empty__body">{children}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="empty empty--error" role="alert">
      <h3 className="empty__title">This did not load</h3>
      <p className="empty__body">{error?.message || 'Something went wrong.'}</p>
      {onRetry && <button type="button" className="btn btn--secondary" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function Pagination({ page, count, pageSize, onPage }) {
  const pages = Math.max(1, Math.ceil(count / pageSize));
  if (pages <= 1) return null;
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return (
    <nav className="pagination" aria-label="Pages">
      <button type="button" className="pagination__btn" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
        <Icon name="chevronLeft" />
      </button>
      {nums.map((n, i) => (
        <span key={n} className="pagination__group">
          {i > 0 && n - nums[i - 1] > 1 && <span className="pagination__gap">…</span>}
          <button type="button" className={`pagination__btn${n === page ? ' pagination__btn--current' : ''}`}
            aria-current={n === page ? 'page' : undefined} onClick={() => onPage(n)}>{n}</button>
        </span>
      ))}
      <button type="button" className="pagination__btn" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">
        <Icon name="chevronRight" />
      </button>
    </nav>
  );
}
