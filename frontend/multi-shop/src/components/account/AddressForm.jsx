import { useEffect, useState } from 'react';

import { getDistricts, getDivisions, getUpazilas, searchAreas } from '../../api/account';
import { useApi } from '../../hooks/useApi';
import { zoneLabel } from '../../utils/address';
import Icon from '../ui/Icon';
import TextField from '../ui/TextField';

function SelectField({ id, label, value, onChange, options, error, disabled, placeholder }) {
  return (
    <div className="field">
      <label htmlFor={id} className="field__label">{label}</label>
      <select id={id} value={value ?? ''} onChange={onChange} disabled={disabled}
        className={`select select--field${error ? ' field__input--error' : ''}`} aria-invalid={error ? 'true' : undefined}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
      {error && <p className="field__error">{error}</p>}
    </div>
  );
}

/**
 * Bangladesh address: name, phone, area search, Division → District → Upazila, house/road (plan.md 3.14).
 * Controlled: `value` + `onChange(nextValue)`. `value.delivery_zone` is filled from the upazila (not sent to the API).
 */
export default function AddressForm({ value, onChange, errors = {}, idPrefix = 'addr', showDefault = false }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const { data: divisions } = useApi(getDivisions, []);
  const { data: districts } = useApi(() => (value.division ? getDistricts(value.division) : []), [value.division]);
  const { data: upazilas } = useApi(() => (value.district ? getUpazilas(value.district) : []), [value.district]);

  // Type-ahead: "mirp" -> Mirpur, Dhaka. Answers are kept with their query, so an old answer is never shown.
  const [query, setQuery] = useState('');
  const [found, setFound] = useState({ q: '', items: [] });
  useEffect(() => {
    if (query.trim().length < 2) return undefined;
    const timer = setTimeout(() => {
      searchAreas(query.trim()).then((items) => setFound({ q: query, items })).catch(() => setFound({ q: query, items: [] }));
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);
  const suggestions = query.trim().length >= 2 && found.q === query ? found.items : [];

  function pick(r) {
    set({ division: r.division.id, district: r.district.id, upazila: r.upazila.id, delivery_zone: r.delivery_zone });
    setQuery('');
  }

  return (
    <div className="address-form">
      <div className="form-grid">
        <TextField id={`${idPrefix}-name`} label="Full name" autoComplete="name" value={value.full_name}
          onChange={(e) => set({ full_name: e.target.value })} error={errors.full_name} />
        <TextField id={`${idPrefix}-phone`} label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel"
          placeholder="01712345678" value={value.phone} onChange={(e) => set({ phone: e.target.value })} error={errors.phone} />
      </div>

      <div className="field area-search">
        <label htmlFor={`${idPrefix}-find`} className="field__label">Find your area <span className="muted">(optional)</span></label>
        <div className="area-search__box">
          <Icon name="search" size={18} />
          <input id={`${idPrefix}-find`} type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a thana or upazila, e.g. Mirpur" autoComplete="off" role="combobox"
            aria-expanded={suggestions.length > 0} aria-controls={`${idPrefix}-found`} />
        </div>
        {suggestions.length > 0 && (
          <ul id={`${idPrefix}-found`} className="area-search__list" role="listbox">
            {suggestions.map((r) => (
              <li key={r.upazila.id} role="option" aria-selected="false">
                <button type="button" onClick={() => pick(r)}>
                  <span>{r.label}</span><span className="muted">{zoneLabel(r.delivery_zone)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="form-grid form-grid--3">
        <SelectField id={`${idPrefix}-division`} label="Division" placeholder="Choose" value={value.division}
          options={divisions || []} error={errors.division}
          onChange={(e) => set({ division: e.target.value, district: '', upazila: '', delivery_zone: '' })} />
        <SelectField id={`${idPrefix}-district`} label="District" placeholder={value.division ? 'Choose' : 'Division first'}
          value={value.district} options={districts || []} error={errors.district} disabled={!value.division}
          onChange={(e) => set({ district: e.target.value, upazila: '', delivery_zone: '' })} />
        <SelectField id={`${idPrefix}-upazila`} label="Upazila / thana" placeholder={value.district ? 'Choose' : 'District first'}
          value={value.upazila} options={upazilas || []} error={errors.upazila} disabled={!value.district}
          onChange={(e) => {
            const u = (upazilas || []).find((x) => String(x.id) === e.target.value);
            set({ upazila: e.target.value, delivery_zone: u?.delivery_zone || '' });
          }} />
      </div>
      {value.delivery_zone && <p className="address-form__zone"><Icon name="truck" size={16} />{zoneLabel(value.delivery_zone)} delivery</p>}

      <TextField id={`${idPrefix}-line1`} label="House, road, landmark" autoComplete="address-line1" value={value.line1}
        onChange={(e) => set({ line1: e.target.value })} error={errors.line1} placeholder="House 12, Road 5" />
      <div className="form-grid">
        <TextField id={`${idPrefix}-area`} label="Area or village (optional)" value={value.area}
          onChange={(e) => set({ area: e.target.value })} error={errors.area} />
        <TextField id={`${idPrefix}-postcode`} label="Postcode (optional)" inputMode="numeric" autoComplete="postal-code"
          value={value.postcode} onChange={(e) => set({ postcode: e.target.value })} error={errors.postcode} />
      </div>
      {showDefault && (
        <label className="check" htmlFor={`${idPrefix}-default`}>
          <input id={`${idPrefix}-default`} type="checkbox" checked={Boolean(value.is_default)}
            onChange={(e) => set({ is_default: e.target.checked })} />
          Use as my default address
        </label>
      )}
    </div>
  );
}
