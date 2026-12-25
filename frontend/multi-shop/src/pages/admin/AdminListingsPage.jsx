import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { getReportedListings } from '../../api/admin';
import { ReportReviewCard } from '../../components/admin/ReviewCards';
import { useAdmin } from '../../components/admin/useAdmin';
import { EmptyState, ErrorState, Pagination } from '../../components/shop/States';
import { ADMIN_REPORT_TABS, PAGE_SIZE } from '../../constant';
import { useApi } from '../../hooks/useApi';

/** /admin/listings?status=open — listings buyers reported (FR-6): hide, dismiss, suspend the store, or reopen. */
export default function AdminListingsPage() {
  const { reloadCounts } = useAdmin();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || 'open';
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(() => getReportedListings({ status, page }), [status, page], { keepPrevious: true });
  const refresh = () => { reload(); reloadCounts(); };

  return (
    <div className="admin-page">
      <div className="admin-head">
        <div>
          <h1 className="dash__title">Reported listings</h1>
          <p className="muted">Buyers flag fake, offensive or misleading products. Hiding a listing closes every report on it.</p>
        </div>
      </div>
      <div className="tabs tabs--compact" role="tablist" aria-label="Report status">
        {ADMIN_REPORT_TABS.map((t) => (
          <button key={t.value} type="button" role="tab" aria-selected={status === t.value}
            className={`tab${status === t.value ? ' tab--active' : ''}`}
            onClick={() => { setParams({ status: t.value }); setPage(1); }}>{t.label}</button>
        ))}
      </div>
      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && loading && <div className="skeleton skeleton--card" />}
      {data && !data.results.length && (
        <EmptyState icon="flag" title={status === 'open' ? 'Nothing reported' : 'No reports here'}>
          {status === 'open' ? 'When a buyer reports a listing, it shows up here.' : 'Try another tab.'}
        </EmptyState>
      )}
      {data?.results.length > 0 && (
        <section className="review-grid review-grid--wide">
          {data.results.map((r) => <ReportReviewCard key={r.id} report={r} onDone={refresh} detailed />)}
        </section>
      )}
      {data && <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onPage={setPage} />}
    </div>
  );
}
