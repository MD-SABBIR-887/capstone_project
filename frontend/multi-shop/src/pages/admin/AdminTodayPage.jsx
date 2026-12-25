import { useState } from 'react';
import { Link } from 'react-router-dom';

import { getAdminVendors, getReport, getReportedListings } from '../../api/admin';
import PlatformCommission from '../../components/admin/PlatformCommission';
import { ReportReviewCard, SellerReviewCard } from '../../components/admin/ReviewCards';
import { useAdmin } from '../../components/admin/useAdmin';
import { ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import { ROUTES } from '../../constant';
import { useApi } from '../../hooks/useApi';
import { saveBlob } from '../../utils/download';
import { shortDate, taka } from '../../utils/format';

const QUEUE_SIZE = 6; // per kind; the full lists are on the Sellers and Listings pages
const iso = (d) => d.toISOString().slice(0, 10);

function defaultRange() {
  const to = new Date();
  const from = new Date(to.getTime() - 29 * 86400000);
  return { from: iso(from), to: iso(to) };
}

function reportCsv(r) {
  const rows = [
    ['Figure', 'Value'], ['From', r.from], ['To', r.to], ['Sales (GMV)', r.gmv], ['Orders', r.orders],
    ['Member orders', r.member_orders], ['Commission earned', r.commission_earned], ['Refunds', r.refunds_total],
    ['Active members', r.active_subscribers], ['New sellers', r.new_vendors], ['Sellers waiting', r.vendors_pending],
    ['Payouts to send', r.payouts_pending],
  ];
  return `\ufeff${rows.map((row) => row.join(',')).join('\n')}\n`;
}

/** Where each taka of sales went: sellers (items + delivery), platform commission, refunds. */
function MoneyBar({ report }) {
  const gmv = Number(report.gmv);
  const commission = Number(report.commission_earned);
  const refunds = Math.min(Number(report.refunds_total), Math.max(gmv - commission, 0));
  const sellers = Math.max(gmv - commission - refunds, 0);
  const pct = (v) => (gmv > 0 ? (v / gmv) * 100 : 0);
  const parts = [
    { key: 'sellers', label: 'Sellers (items + delivery)', value: sellers },
    { key: 'commission', label: 'Commission', value: commission },
    { key: 'refunds', label: 'Refunds', value: refunds },
  ];
  return (
    <div className="money-bar">
      <span className="money-bar__title">Where the money goes</span>
      {gmv > 0 ? (
        <div className="money-bar__track" role="img"
          aria-label={parts.map((p) => `${p.label} ${taka(p.value)}`).join(', ')}>
          {parts.map((p) => p.value > 0 && <span key={p.key} className={`money-bar__part money-bar__part--${p.key}`} style={{ width: `${pct(p.value)}%` }} />)}
        </div>
      ) : (
        <div className="money-bar__track money-bar__track--empty" />
      )}
      <div className="money-bar__legend">
        {parts.map((p) => (
          <span key={p.key}><i className={`money-bar__key money-bar__part--${p.key}`} aria-hidden="true" />{p.label} <strong>{taka(p.value)}</strong></span>
        ))}
      </div>
    </div>
  );
}

/** /admin — approved design A: "N things to review" first, then the money, the numbers and the commission. */
export default function AdminTodayPage() {
  const { counts, reloadCounts } = useAdmin();
  const [range, setRange] = useState(defaultRange);
  const [draft, setDraft] = useState(range);
  const [rangeError, setRangeError] = useState('');
  const { data: report, error, reload } = useApi(() => getReport(range.from, range.to), [range.from, range.to], { keepPrevious: true });
  const { data: sellers, reload: reloadSellers } = useApi(() => getAdminVendors({ status: 'pending', page_size: QUEUE_SIZE }), [], { keepPrevious: true });
  const { data: reports, reload: reloadReports } = useApi(() => getReportedListings({ status: 'open', page_size: QUEUE_SIZE }), [], { keepPrevious: true });

  const queue = [...(sellers?.results || []).map((v) => ({ kind: 'seller', v })), ...(reports?.results || []).map((r) => ({ kind: 'report', r }))];
  const total = counts.sellers + counts.listings;
  const loadingQueue = !sellers || !reports;

  const onDone = () => { reloadSellers(); reloadReports(); reloadCounts(); reload(); };

  function applyRange(e) {
    e.preventDefault();
    if (!draft.from || !draft.to || draft.from > draft.to) {
      setRangeError('Choose a start date on or before the end date.');
      return;
    }
    setRangeError('');
    setRange(draft);
  }

  return (
    <div className="admin-page">
      <div className="admin-head">
        <div>
          <h1 className="dash__title">{loadingQueue ? 'Today' : total ? `${total} ${total === 1 ? 'thing' : 'things'} to review` : 'All caught up'}</h1>
          <p className="muted">{total ? 'New sellers and reported listings, newest first. Everything else is running.' :'No new sellers or reported listings are waiting.'}</p>
        </div>
        <span className="admin-head__tools no-print">
          <Button variant="secondary" className="btn--small" disabled={!report}
            onClick={() => saveBlob(new Blob([reportCsv(report)], { type: 'text/csv' }), `multishop-report-${report.from}-to-${report.to}.csv`)}>
            <Icon name="download" size={17} />Download CSV
          </Button>
          <Button variant="secondary" className="btn--small" onClick={() => window.print()}><Icon name="printer" size={17} />Print</Button>
        </span>
      </div>

      {queue.length > 0 && (
        <section className="review-grid no-print" aria-label="To review">
          {queue.map((q) => (q.kind === 'seller'
            ? <SellerReviewCard key={`s-${q.v.id}`} vendor={q.v} onDone={onDone} />
            : <ReportReviewCard key={`r-${q.r.id}`} report={q.r} onDone={onDone} />))}
        </section>
      )}
      {total > queue.length && (
        <p className="muted no-print">
          More waiting: <Link to={ROUTES.adminSellers}>all sellers</Link> · <Link to={ROUTES.adminListings}>all reported listings</Link>
        </p>
      )}

      {error && <ErrorState error={error} onRetry={reload} />}

      <section className="dash-money" aria-label="Sales and money">
        <div className="dash-money__numbers">
          <form className="range-form no-print" onSubmit={applyRange}>
            <label htmlFor="rf-from">From<input id="rf-from" type="date" value={draft.from} max={draft.to} onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))} /></label>
            <label htmlFor="rf-to">To<input id="rf-to" type="date" value={draft.to} min={draft.from} onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))} /></label>
            <Button type="submit" className="btn--small">Show</Button>
          </form>
          {rangeError && <Alert tone="error">{rangeError}</Alert>}
          <div>
            <span className="muted">Sales (GMV), {report ? `${shortDate(report.from)} – ${shortDate(report.to)}` : '…'}</span>
            <p className="dash-money__big">{report ? taka(report.gmv) : '…'}</p>
            <span className="muted">{report ? `${report.orders} orders · ${report.member_orders} by members` : ' '}</span>
          </div>
        </div>
        <div className="dash-money__chart">{report && <MoneyBar report={report} />}</div>
      </section>

      <div className="admin-tiles">
        {[
          ['Commission earned', report && taka(report.commission_earned)],
          ['Refunds', report && taka(report.refunds_total)],
          ['Active members', report?.active_subscribers],
          ['New sellers', report?.new_vendors],
          ['Payouts to send', report && taka(report.payouts_pending)],
        ].map(([label, value]) => (
          <div key={label} className="admin-tile"><span>{label}</span><strong>{value ?? '…'}</strong></div>
        ))}
        <PlatformCommission />
      </div>
    </div>
  );
}
