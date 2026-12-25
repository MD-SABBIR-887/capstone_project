import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { applyForStore, getSellerTerms } from '../../api/vendor';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import TextField from '../../components/ui/TextField';
import { ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';
import { useApi } from '../../hooks/useApi';

/** Selling points from the live terms: the commission is whatever the admin has set (it can be 0%). */
function points(terms) {
  const rate = Number(terms?.commission_rate || 0);
  return [
    !terms ? 'Free to open.'
      : rate > 0 ? `Free to open. MultiShop keeps ${rate}% of item sales, only when you sell.` : 'Free to open, and no commission on your sales right now.',
    terms?.auto_approve === false ? 'Your store is checked by our team before it opens.' : 'Publish at once: new stores are approved straight away.',
    'Sell new or used items: second-hand goods are welcome, just describe their condition.',
    'Ask AI suggests a fair price from similar products.',
    `Get paid 7 days after each delivery${terms ? ` (the ${terms.return_window_days}-day return window)` : ''}.`,
  ];
}

/** /sell — open a store in one short form (FR-5). Only the store name is required. */
export default function OpenStorePage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [logo, setLogo] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const { data: terms } = useApi(getSellerTerms, []);

  if (user.is_vendor) return <Navigate to={ROUTES.vendor} replace />;

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setErrors({ store_name: 'Give your store a name.' });
      return;
    }
    setBusy(true);
    setMessage('');
    try {
      await applyForStore(name.trim(), logo);
      await refreshUser();
      navigate(ROUTES.vendor, { replace: true });
    } catch (err) {
      setErrors(err.fields);
      setMessage(Object.keys(err.fields).length ? '' : err.message);
      setBusy(false);
    }
  }

  return (
    <div className="container section open-store">
      <section className="open-store__pitch">
        <p className="eyebrow">Sell on MultiShop</p>
        <h1 className="open-store__title">Open your store in one minute.</h1>
        <ul className="benefits">
          {points(terms).map((p) => <li key={p}><Icon name="check" size={18} strokeWidth={2.2} />{p}</li>)}
        </ul>
      </section>
      <form className="panel open-store__form" onSubmit={submit} noValidate>
        <h2 className="panel__title">Your store</h2>
        {message && <Alert tone="error">{message}</Alert>}
        <TextField id="os-name" label="Store name" value={name} maxLength={120} placeholder="e.g. Rahim Fashion"
          onChange={(e) => { setName(e.target.value); setErrors({}); }} error={errors.store_name}
          hint="Buyers see this name. You can change it later." />
        <div className="field">
          <span className="field__label">Logo (optional)</span>
          <label htmlFor="os-logo" className="file-drop">
            <Icon name="image" size={22} />
            <span>{logo ? logo.name : 'Choose an image'}</span>
          </label>
          <input id="os-logo" type="file" accept="image/*" className="visually-hidden" onChange={(e) => setLogo(e.target.files?.[0] || null)} />
          {errors.logo && <p className="field__error">{errors.logo}</p>}
        </div>
        <Button type="submit" loading={busy}>Open my store</Button>
        <p className="muted">Banner, description and delivery fees can be added later in Store settings.</p>
      </form>
    </div>
  );
}
