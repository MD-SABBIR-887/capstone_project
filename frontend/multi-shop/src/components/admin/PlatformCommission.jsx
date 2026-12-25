import { useState } from 'react';

import { getSettings, setPlatformCommission } from '../../api/admin';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import Button from '../ui/Button';

/** The platform commission (FR-34): only the admin sets it, 0% allowed. A teal tile that turns into a small form. */
export default function PlatformCommission() {
  const { notify } = useShop();
  const { data, reload } = useApi(getSettings, [], { keepPrevious: true });
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const rate = data ? Number(data.default_commission_rate) : null;

  async function save(e) {
    e.preventDefault();
    const n = Number(value);
    if (value === '' || Number.isNaN(n) || n < 0 || n > 100) {
      setError('Enter a percent from 0 to 100.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await setPlatformCommission(value);
      notify(n === 0 ? 'Commission is now off (0%) for stores without their own rate.' : `Platform commission is now ${n}%.`);
      setEditing(false);
      reload();
    } catch (err) {
      setError(err.fields.default_commission_rate || err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="commission-tile">
      <span className="commission-tile__label">Platform commission</span>
      {!editing ? (
        <>
          <strong className="commission-tile__value">{rate === null ? '…' : rate > 0 ? `${rate}%` : '0% (off)'}</strong>
          <span className="commission-tile__hint">For stores without their own rate. New orders only.</span>
          <button type="button" className="commission-tile__change" onClick={() => { setValue(rate ?? ''); setEditing(true); }}>Change</button>
        </>
      ) : (
        <form className="commission-tile__form" onSubmit={save} noValidate>
          <label htmlFor="platform-rate" className="visually-hidden">Commission percent</label>
          <span className="commission-tile__input">
            <input id="platform-rate" type="number" min="0" max="100" step="0.01" inputMode="decimal" value={value}
              onChange={(e) => { setValue(e.target.value); setError(''); }} autoFocus />%
          </span>
          {error && <span className="commission-tile__error" role="alert">{error}</span>}
          <span className="commission-tile__buttons">
            <Button type="submit" className="btn--small btn--on-primary" loading={busy}>Save</Button>
            <button type="button" className="link-btn commission-tile__cancel" onClick={() => setEditing(false)}>Cancel</button>
          </span>
        </form>
      )}
    </div>
  );
}
