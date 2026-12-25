// Bangladeshi digit grouping (1,20,000) is the same as Indian grouping.
const TAKA = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });

/** "1200.00" -> "৳1,200"; "450.50" -> "৳450.5" */
export function taka(value) {
  if (value === null || value === undefined || value === '') return '';
  return `৳${TAKA.format(Number(value))}`;
}

export function rating(value) {
  return Number(value || 0).toFixed(1);
}

export function shortDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function dateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

/** "Used – good" for a condition value; "" for new (new is the normal case and needs no label). */
export function usedLabel(condition) {
  if (!condition || condition === 'new') return '';
  return { like_new: 'Used – like new', good: 'Used – good', fair: 'Used – fair' }[condition] || 'Used';
}

/** "10% commission" or "no commission" (the admin may set 0%). */
export function commissionText(rate) {
  const n = Number(rate || 0);
  return n > 0 ? `${n}% commission` : 'no commission';
}

/** Member saving per unit, or 0. */
export function saving(price, yourPrice) {
  const diff = Number(price) - Number(yourPrice);
  return diff > 0 ? diff : 0;
}
