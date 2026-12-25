import { useEffect, useMemo, useState } from 'react';

import { updateMyStore } from '../../api/vendor';
import { useSeller } from '../../components/seller/useSeller';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import TextField from '../../components/ui/TextField';
import { DELIVERY_ZONES } from '../../constant';
import { taka } from '../../utils/format';

const FEE_FIELD = { inside_dhaka: 'shipping_fee_inside_dhaka', sub_dhaka: 'shipping_fee_sub_dhaka', outside_dhaka: 'shipping_fee_outside_dhaka' };

function usePreview(file, fallback) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : fallback), [file, fallback]);
  useEffect(() => () => { if (file) URL.revokeObjectURL(url); }, [file, url]);
  return url;
}

function SettingsForm({ store, onSaved }) {
  const [form, setForm] = useState({
    store_name: store.store_name, description: store.description,
    shipping_fee_inside_dhaka: store.shipping_fee_inside_dhaka, shipping_fee_sub_dhaka: store.shipping_fee_sub_dhaka,
    shipping_fee_outside_dhaka: store.shipping_fee_outside_dhaka,
  });
  const [logo, setLogo] = useState(null);
  const [banner, setBanner] = useState(null);
  const logoUrl = usePreview(logo, store.logo);
  const bannerUrl = usePreview(banner, store.banner);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ tone: '', text: '' });
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => { setForm((f) => ({ ...f, [field]: e.target.value })); setErrors((x) => ({ ...x, [field]: undefined })); };

  async function save(e) {
    e.preventDefault();
    const found = {};
    if (!form.store_name.trim()) found.store_name = 'Your store needs a name.';
    Object.values(FEE_FIELD).forEach((f) => { if (!(Number(form[f]) >= 0) || form[f] === '') found[f] = 'Enter 0 or more.'; });
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setStatus({ tone: '', text: '' });
    try {
      await updateMyStore({ ...form, store_name: form.store_name.trim(), ...(logo ? { logo } : {}), ...(banner ? { banner } : {}) });
      setLogo(null);
      setBanner(null);
      setStatus({ tone: 'success', text: 'Store settings saved.' });
      onSaved();
    } catch (err) {
      setErrors(err.fields);
      setStatus({ tone: 'error', text: Object.keys(err.fields).length ? 'Please check the fields marked below.' : err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="form-columns" onSubmit={save} noValidate>
      <div className="panel">
        <h2 className="panel__title">Store page</h2>
        {status.text && <Alert tone={status.tone}>{status.text}</Alert>}
        <div className="banner-field">
          <div className="banner-field__preview">{bannerUrl ? <img src={bannerUrl} alt="Banner" /> : <span>No banner yet</span>}</div>
          <label htmlFor="st-banner" className="btn btn--secondary btn--small"><Icon name="image" size={17} />Change banner</label>
          <input id="st-banner" type="file" accept="image/*" className="visually-hidden" onChange={(e) => setBanner(e.target.files?.[0] || null)} />
          {errors.banner && <p className="field__error">{errors.banner}</p>}
        </div>
        <div className="avatar-field">
          <span className="avatar-field__img">{logoUrl ? <img src={logoUrl} alt="Logo" /> : store.store_name[0]}</span>
          <label htmlFor="st-logo" className="btn btn--secondary btn--small">Change logo</label>
          <input id="st-logo" type="file" accept="image/*" className="visually-hidden" onChange={(e) => setLogo(e.target.files?.[0] || null)} />
          {errors.logo && <p className="field__error">{errors.logo}</p>}
        </div>
        <TextField id="st-name" label="Store name" value={form.store_name} maxLength={120} onChange={set('store_name')} error={errors.store_name} />
        <div className="field">
          <label htmlFor="st-desc" className="field__label">About your store</label>
          <textarea id="st-desc" rows={4} className="textarea" value={form.description} onChange={set('description')} placeholder="What you sell, where you are, why buyers love you" />
        </div>
      </div>

      <div className="form-columns__side">
        <section className="panel">
          <h2 className="panel__title">Delivery fees</h2>
          <p className="muted">Buyers pay this once per order from your store, by the zone of their address.</p>
          {DELIVERY_ZONES.map((z) => (
            <TextField key={z.value} id={`st-${z.value}`} label={`${z.label} (৳)`} type="number" min="0" step="1" inputMode="numeric"
              value={form[FEE_FIELD[z.value]]} onChange={set(FEE_FIELD[z.value])} error={errors[FEE_FIELD[z.value]]} />
          ))}
        </section>
        <section className="panel">
          <h2 className="panel__title">Your account</h2>
          <dl className="side-card__totals">
            <div><dt>Status</dt><dd className="capitalize">{store.status}</dd></div>
            <div><dt>Commission</dt><dd>{Number(store.commission_rate) > 0 ? `${Number(store.commission_rate)}% of item sales` : 'None (0%)'}</dd></div>
            <div><dt>Published listings</dt><dd>{store.active_listings}{store.listing_limit != null ? ` of ${store.listing_limit}` : ''}</dd></div>
            <div><dt>Payouts</dt><dd>{store.payouts_enabled ? 'On' : 'Not set up'}</dd></div>
            <div><dt>Seller rating</dt><dd>{Number(store.rating_avg).toFixed(1)} ★</dd></div>
          </dl>
          <p className="muted">
            The commission is set by MultiShop{store.commission_source === 'store' ? ' especially for your store' : ' for all stores'}; you cannot change it here.
            {' '}Example: an order delivered inside Dhaka pays you its items + {taka(form.shipping_fee_inside_dhaka)}{Number(store.commission_rate) > 0 ? ' − commission' : ''}.
          </p>
        </section>
        <Button type="submit" loading={busy} className="panel__submit">Save settings</Button>
      </div>
    </form>
  );
}

/** /vendor/store — store profile and delivery fees per zone (FR-5, FR-24). */
export default function StoreSettingsPage() {
  const { store, reloadStore } = useSeller();
  return (
    <>
      <h1 className="page-title page-title--account">Store settings</h1>
      <SettingsForm key={store.slug} store={store} onSaved={reloadStore} />
    </>
  );
}
