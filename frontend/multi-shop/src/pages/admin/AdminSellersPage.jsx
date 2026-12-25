import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { approveVendor, getAdminVendors, rejectVendor, setVendorCommission, suspendVendor } from '../../api/admin';
import PlatformCommission from '../../components/admin/PlatformCommission';
import { useAdmin } from '../../components/admin/useAdmin';
import { EmptyState, ErrorState, Pagination } from '../../components/shop/States';
import Button from '../../components/ui/Button';
import { ADMIN_SELLER_TABS, PAGE_SIZE, ROUTES, VENDOR_STATUS } from '../../constant';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import { shortDate } from '../../utils/format';

/** The store's commission: its own rate (0 allowed) or the platform rate (FR-34). */
function CommissionCell({ vendor, onSaved }) {
  const { notify } = useShop();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const own = vendor.commission_rate !== null;

  async function save(rate, message) {
    setBusy(true);
    try {
      await setVendorCommission(vendor.id, rate);
      notify(message);
      setEditing(false);
      onSaved();
    } catch (err) {
      notify(err.fields.commission_rate || err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  if (!editing) {
    return (
      <span className="commission-cell">
        <strong>{Number(vendor.effective_commission_rate)}%</strong>
        <span className="muted">{own ? 'own rate' : 'platform'}</span>
        <button type="button" className="link-btn" onClick={() => { setValue(own ? vendor.commission_rate : ''); setEditing(true); }}>Edit</button>
      </span>
    );
  }
  return (
    <form className="commission-cell commission-cell--edit" onSubmit={(e) => {
      e.preventDefault();
      const n = Number(value);
      if (value === '' || Number.isNaN(n) || n < 0 || n > 100) { notify('Enter a percent from 0 to 100.', 'error'); return; }
      save(value, `${vendor.store_name} now pays ${n}% commission.`);
    }}>
      <label htmlFor={`cr-${vendor.id}`} className="visually-hidden">Commission percent for {vendor.store_name}</label>
      <input id={`cr-${vendor.id}`} type="number" min="0" max="100" step="0.01" value={value} onChange={(e) => setValue(e.target.value)} autoFocus />%
      <Button type="submit" className="btn--small" loading={busy}>Save</Button>
      <button type="button" className="link-btn" disabled={busy} onClick={() => save('0', `${vendor.store_name} pays no commission now.`)}>0%</button>
      {own && <button type="button" className="link-btn" disabled={busy} onClick={() => save(null, `${vendor.store_name} uses the platform rate again.`)}>Use platform</button>}
      <button type="button" className="link-btn link-btn--muted" onClick={() => setEditing(false)}>Cancel</button>
    </form>
  );
}

/** Approve / reject / suspend with a reason the seller sees. */
function StatusActions({ vendor, onDone }) {
  const { notify } = useShop();
  const [asking, setAsking] = useState(null); // 'reject' | 'suspend'
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(fn, message) {
    setBusy(true);
    try {
      await fn();
      notify(message);
      setAsking(null);
      setReason('');
      onDone();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  if (asking) {
    return (
      <form className="reason-inline" onSubmit={(e) => {
        e.preventDefault();
        run(() => (asking === 'reject' ? rejectVendor : suspendVendor)(vendor.id, reason.trim()), `${vendor.store_name} ${asking === 'reject' ? 'rejected' : 'suspended'}.`);
      }}>
        <label htmlFor={`rs-${vendor.id}`} className="visually-hidden">Reason</label>
        <input id={`rs-${vendor.id}`} value={reason} maxLength={255} onChange={(e) => setReason(e.target.value)} placeholder="Reason the seller sees (optional)" autoFocus />
        <Button type="submit" className="btn--small btn--danger" loading={busy}>{asking === 'reject' ? 'Reject' : 'Suspend'}</Button>
        <button type="button" className="link-btn" onClick={() => setAsking(null)}>Cancel</button>
      </form>
    );
  }
  const s = vendor.status;
  return (
    <span className="row-actions">
      {s !== 'approved' && (
        <Button className="btn--small" loading={busy} onClick={() => run(() => approveVendor(vendor.id), `${vendor.store_name} approved.`)}>
          {s === 'pending' ? 'Approve' : 'Re-approve'}
        </Button>
      )}
      {s === 'pending' && <button type="button" className="link-btn link-btn--danger" onClick={() => setAsking('reject')}>Reject</button>}
      {s === 'approved' && <button type="button" className="link-btn link-btn--danger" onClick={() => setAsking('suspend')}>Suspend</button>}
    </span>
  );
}

/** /admin/sellers?status=pending — approvals, suspensions and each store's commission (FR-6, FR-9, FR-34). */
export default function AdminSellersPage() {
  const { reloadCounts } = useAdmin();
  const [params, setParams] = useSearchParams();
  const status = params.get('status') ?? 'pending';
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi(() => getAdminVendors({ status, page }), [status, page], { keepPrevious: true });
  const refresh = () => { reload(); reloadCounts(); };

  return (
    <div className="admin-page">
      <div className="admin-head">
        <div>
          <h1 className="dash__title">Sellers</h1>
          <p className="muted">Approve new stores, suspend bad ones, and set each store’s commission (0% allowed).</p>
        </div>
      </div>
      <div className="admin-tiles admin-tiles--one"><PlatformCommission /></div>

      <div className="tabs tabs--compact tabs--scroll" role="tablist" aria-label="Seller status">
        {ADMIN_SELLER_TABS.map((t) => (
          <button key={t.value || 'all'} type="button" role="tab" aria-selected={status === t.value}
            className={`tab${status === t.value ? ' tab--active' : ''}`}
            onClick={() => { setParams({ status: t.value }); setPage(1); }}>{t.label}</button>
        ))}
      </div>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && loading && <div className="skeleton skeleton--card" />}
      {data && !data.results.length && (
        <EmptyState icon="store" title={status === 'pending' ? 'No one is waiting' : 'No stores here'}>
          {status === 'pending' ? 'New stores that need approval show up here.' : 'Try another tab.'}
        </EmptyState>
      )}
      {data?.results.length > 0 && (
        <div className="table-box">
          <table className="data-table">
            <thead><tr><th>Store</th><th>Status</th><th>Commission</th><th>Payouts</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {data.results.map((v) => {
                const st = VENDOR_STATUS[v.status];
                return (
                  <tr key={v.id}>
                    <td>
                      {v.status === 'approved' ? <Link to={ROUTES.store(v.slug)} target="_blank" className="strong">{v.store_name}</Link> : <strong>{v.store_name}</strong>}
                      <span className="muted block">{v.owner_email} · since {shortDate(v.created_at)}</span>
                      {v.status_reason && <span className="muted block">Reason: {v.status_reason}</span>}
                    </td>
                    <td><span className={`status status--${st.tone}`}>{st.label}</span></td>
                    <td><CommissionCell vendor={v} onSaved={reload} /></td>
                    <td>{v.payouts_enabled ? 'Connected' : <span className="muted">Not set up</span>}</td>
                    <td><StatusActions vendor={v} onDone={refresh} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {data && <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onPage={setPage} />}
    </div>
  );
}
