import { rating as fmt } from '../../utils/format';
import Icon from '../ui/Icon';

/** "★ 4.5 (12)". With `count` 0 it says "No reviews yet". */
export default function Stars({ value, count, compact = false }) {
  if (!count) return <span className="stars stars--none">No reviews yet</span>;
  return (
    <span className="stars" aria-label={`Rated ${fmt(value)} out of 5 from ${count} reviews`}>
      <Icon name="star" fill="currentColor" strokeWidth={0} size={compact ? 13 : 15} className="stars__icon" />
      <span className="stars__value">{fmt(value)}</span>
      <span className="stars__count">({count})</span>
    </span>
  );
}
