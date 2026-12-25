import { useState } from 'react';

import { createAddress, deleteAddress, getAddresses, updateAddress } from '../../api/account';
import AddressForm from '../../components/account/AddressForm';
import { EmptyState, ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import { addressLine, EMPTY_ADDRESS, toApiBody, toFormValue, validateAddress, zoneLabel } from '../../utils/address';

function AddressEditor({ initial, onSave, onCancel, title }) {
  const [value, setValue] = useState(initial);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e) {
    e.preventDefault();
    const found = validateAddress(value);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setMessage('');
    try {
      await onSave(toApiBody(value, { withDefault: true }));
    } catch (err) {
      setErrors(err.fields);
      setMessage(Object.keys(err.fields).length ? 'Please check the fields marked below.' : err.message);
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={save} noValidate>
      <h2 className="panel__title">{title}</h2>
      {message && <Alert tone="error">{message}</Alert>}
      <AddressForm value={value} onChange={setValue} errors={errors} idPrefix="ad" showDefault />
      <div className="inline-form__actions">
        <Button type="submit" loading={busy}>Save address</Button>
        <button type="button" className="link-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

/** /account/addresses — saved addresses for one-page checkout (FR-3). */
export default function AddressesPage() {
  const { notify } = useShop();
  const { data: addresses, error, loading, reload } = useApi(getAddresses, []);
  const [editing, setEditing] = useState(null); // 'new' | address id
  const [confirmDelete, setConfirmDelete] = useState(null);

  async function act(fn, text) {
    try {
      await fn();
      setEditing(null);
      setConfirmDelete(null);
      notify(text);
      reload();
    } catch (err) {
      notify(err.message, 'error');
    }
  }

  return (
    <>
      <div className="page-head">
        <h1 className="page-title page-title--account">Addresses</h1>
        {editing !== 'new' && <Button onClick={() => setEditing('new')}><Icon name="pin" size={18} />Add an address</Button>}
      </div>

      {editing === 'new' && (
        <AddressEditor title="New address" initial={EMPTY_ADDRESS} onCancel={() => setEditing(null)}
          onSave={(body) => act(() => createAddress(body), 'Address saved.')} />
      )}

      {loading && <div className="skeleton skeleton--card" />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {addresses && !addresses.length && editing !== 'new' && (
        <EmptyState icon="pin" title="No saved addresses">Add one to check out in one step.</EmptyState>
      )}

      <div className="address-grid">
        {addresses?.map((a) => (editing === a.id ? (
          <AddressEditor key={a.id} title="Edit address" initial={toFormValue(a)} onCancel={() => setEditing(null)}
            onSave={(body) => act(() => updateAddress(a.id, body), 'Address updated.')} />
        ) : (
          <article key={a.id} className={`address-card${a.is_default ? ' address-card--default' : ''}`}>
            <div className="address-card__head">
              <strong>{a.full_name}</strong>
              {a.is_default && <span className="status status--primary">Default</span>}
            </div>
            <p className="address-card__text">{addressLine(a)}<br />{a.division.name} Division{a.postcode && ` · ${a.postcode}`}<br />{a.phone}</p>
            <p className="address-card__zone"><Icon name="truck" size={16} />{zoneLabel(a.upazila.delivery_zone)} delivery</p>
            {confirmDelete === a.id ? (
              <div className="address-card__confirm">
                <span>Delete this address?</span>
                <button type="button" className="link-btn link-btn--danger" onClick={() => act(() => deleteAddress(a.id), 'Address deleted.')}>Delete</button>
                <button type="button" className="link-btn" onClick={() => setConfirmDelete(null)}>Keep</button>
              </div>
            ) : (
              <div className="address-card__actions">
                <button type="button" className="link-btn" onClick={() => setEditing(a.id)}>Edit</button>
                {!a.is_default && (
                  <button type="button" className="link-btn" onClick={() => act(() => updateAddress(a.id, { is_default: true }), 'Default address changed.')}>Make default</button>
                )}
                <button type="button" className="link-btn link-btn--muted" onClick={() => setConfirmDelete(a.id)}>Delete</button>
              </div>
            )}
          </article>
        )))}
      </div>
    </>
  );
}
