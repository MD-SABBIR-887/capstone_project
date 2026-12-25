import { DELIVERY_ZONES, PHONE_PATTERN } from '../constant';

export const EMPTY_ADDRESS = {
  full_name: '', phone: '', division: '', district: '', upazila: '', area: '', line1: '', postcode: '',
  is_default: false, delivery_zone: '',
};

/** An address from the API (nested names) -> form value (IDs). */
export function toFormValue(a) {
  return {
    full_name: a.full_name, phone: a.phone, division: a.division.id, district: a.district.id, upazila: a.upazila.id,
    area: a.area || '', line1: a.line1, postcode: a.postcode || '', is_default: a.is_default,
    delivery_zone: a.upazila.delivery_zone,
  };
}

/** Form value -> request body for addresses/ and checkout/ (delivery_zone is only for the page). */
export function toApiBody(v, { withDefault = false } = {}) {
  return {
    full_name: v.full_name.trim(), phone: v.phone.trim(), division: Number(v.division), district: Number(v.district),
    upazila: Number(v.upazila), area: v.area.trim(), line1: v.line1.trim(), postcode: v.postcode.trim(),
    ...(withDefault ? { is_default: Boolean(v.is_default) } : {}),
  };
}

export function validateAddress(v) {
  const errors = {};
  if (!v.full_name.trim()) errors.full_name = 'Enter the name of the person receiving it.';
  if (!PHONE_PATTERN.test(v.phone.trim())) errors.phone = 'Enter a Bangladeshi mobile number, e.g. 01712345678.';
  if (!v.division) errors.division = 'Choose a division.';
  if (!v.district) errors.district = 'Choose a district.';
  if (!v.upazila) errors.upazila = 'Choose an upazila or thana.';
  if (!v.line1.trim()) errors.line1 = 'Enter the house, road or landmark.';
  return errors;
}

export const zoneLabel = (z) => DELIVERY_ZONES.find((d) => d.value === z)?.label || '';

/** "House 12, Road 5, Pallabi, Mirpur, Dhaka" from an API address. */
export function addressLine(a) {
  return [a.line1, a.area, a.upazila?.name, a.district?.name].filter(Boolean).join(', ');
}
