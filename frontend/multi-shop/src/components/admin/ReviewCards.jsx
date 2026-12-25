import { useState } from 'react';
import { Link } from 'react-router-dom';

import { approveVendor, rejectVendor, suspendVendor, updateReport } from '../../api/admin';
import { REPORT_REASONS, ROUTES } from '../../constant';
import { useShop } from '../../context/useShop';
import { dateTime, shortDate, usedLabel } from '../../utils/format';
import Button from '../ui/Button';

/** Ask for a short reason (shown to the seller), then run `onConfirm(reason)`. */
function ReasonForm({ id, prompt, confirmLabel, onConfirm, onCancel }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <form className="review-card__reason" onSubmit={async (e) => { e.preventDefault(); setBusy(true); try { await onConfirm(reason.trim()); } finally { setBusy(false); } }}>
      <label htmlFor={id} className="field__label">{prompt}</label>
      <input id={id} value={reason} maxLength={255} onChange={(e) => setReason(e.target.value)} placeholder="Optional" />
      <div className="inline-form__actions">
        <Button type="submit" className="btn--small btn--danger" loading={busy}>{confirmLabel}</Button>
        <button type="button" className="link-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

/** Run an admin action, show a toast, then tell the page to reload. Errors become a toast too. */
function useAction(onDone) {
  const { notify } = useShop();
  const [busy, setBusy] = useState('');
  async function run(key, fn, message) {
    setBusy(key);
    try {
      await fn();
      notify(message);
      onDone();
    } catch (err) {
      notify(err.message, 'error');
      setBusy('');
    }
  }
  return [busy, run];
}

/** A store waiting for approval (FR-6). */
export function SellerReviewCard({ vendor, onDone }) {
  const [busy, run] = useAction(onDone);
  const [rejecting, setRejecting] = useState(false);
  return (
    <article className="review-card review-card--seller">
      <span className="review-card__tag review-card__tag--seller">New seller</span>
      <p className="review-card__text"><strong>{vendor.store_name}</strong><span>{vendor.owner_email} · applied {shortDate(vendor.created_at)}</span></p>
      {rejecting ? (
        <ReasonForm id={`rj-${vendor.id}`} prompt="Why is it rejected? The seller sees this." confirmLabel="Reject store"
          onCancel={() => setRejecting(false)}
          onConfirm={(reason) => run('reject', () => rejectVendor(vendor.id, reason), `${vendor.store_name} rejected.`)} />
      ) : (
        <span className="review-card__actions">
          <Button className="btn--small" loading={busy === 'approve'} disabled={Boolean(busy)}
            onClick={() => run('approve', () => approveVendor(vendor.id), `${vendor.store_name} approved. The seller gets an email.`)}>Approve</Button>
          <Button variant="secondary" className="btn--small" disabled={Boolean(busy)} onClick={() => setRejecting(true)}>Reject</Button>
        </span>
      )}
    </article>
  );
}

const reasonLabel = (r) => REPORT_REASONS.find((x) => x.value === r)?.label || r;
const STATUS_TEXT = { open: 'Open', actioned: 'Action taken', dismissed: 'Dismissed' };

/** A reported listing (FR-6 "Report listing"). Open reports get Hide / Dismiss / Suspend store; closed ones can be reopened. */
export function ReportReviewCard({ report, onDone, detailed = false }) {
  const [busy, run] = useAction(onDone);
  const [suspending, setSuspending] = useState(false);
  const p = report.product;
  const isOpen = report.status === 'open';
  const visible = p.status === 'published';

  return (
    <article className={`review-card review-card--report${isOpen ? '' : ' review-card--closed'}`}>
      <span className="review-card__head">
        <span className="review-card__tag review-card__tag--report">{reasonLabel(report.reason)}</span>
        {!isOpen && <span className={`status status--${report.status === 'actioned' ? 'success' : 'primary'}`}>{STATUS_TEXT[report.status]}</span>}
      </span>
      <p className="review-card__text">
        <strong>{visible ? <Link to={ROUTES.product(p.slug)} target="_blank">{p.title}</Link> : p.title}</strong>
        <span>
          {p.store}{usedLabel(p.condition) && ` · ${usedLabel(p.condition)}`}
          {!visible && ' · hidden from buyers'}{p.vendor_status === 'suspended' && ' · store suspended'}
        </span>
      </p>
      {report.details && <p className="review-card__quote">“{report.details}”</p>}
      {detailed && <p className="review-card__meta">Reported by {report.reporter_email || 'a deleted user'} · {dateTime(report.created_at)}</p>}
      {report.admin_note && <p className="review-card__meta">Note: {report.admin_note}</p>}

      {isOpen && !suspending && (
        <span className="review-card__actions">
          <Button className="btn--small btn--danger" loading={busy === 'hide'} disabled={Boolean(busy)}
            onClick={() => run('hide', () => updateReport(report.id, { hide_product: true }), `“${p.title}” is hidden from buyers.`)}>Hide listing</Button>
          <Button variant="secondary" className="btn--small" loading={busy === 'dismiss'} disabled={Boolean(busy)}
            onClick={() => run('dismiss', () => updateReport(report.id, { status: 'dismissed' }), 'Report dismissed.')}>Dismiss</Button>
          {p.vendor_status !== 'suspended' && (
            <button type="button" className="link-btn link-btn--danger" disabled={Boolean(busy)} onClick={() => setSuspending(true)}>Suspend store</button>
          )}
        </span>
      )}
      {isOpen && suspending && (
        <ReasonForm id={`sp-${report.id}`} prompt={`Suspend ${p.store}? All its products are hidden. Reason:`} confirmLabel="Suspend store"
          onCancel={() => setSuspending(false)}
          onConfirm={(reason) => run('suspend', async () => {
            await suspendVendor(p.vendor_id, reason || `Reported listing: ${p.title}`);
            await updateReport(report.id, { status: 'actioned', admin_note: reason || 'Store suspended' });
          }, `${p.store} is suspended.`)} />
      )}
      {!isOpen && detailed && (
        <span className="review-card__actions">
          <Button variant="secondary" className="btn--small" loading={busy === 'reopen'}
            onClick={() => run('reopen', () => updateReport(report.id, { status: 'open' }), 'Report reopened.')}>Reopen</Button>
        </span>
      )}
    </article>
  );
}
