import { taka } from '../../utils/format';

/**
 * The price rule shown to buyers (plan.md 9):
 * - member paying less: member price, struck-out normal price, "Member price" badge
 * - non-member with a member price: normal price + "Members ৳…" hint
 */
export default function PriceTag({ price, memberPrice, yourPrice, size = 'md' }) {
  const paysLess = yourPrice !== undefined && Number(yourPrice) < Number(price);
  return (
    <div className={`price price--${size}`}>
      {paysLess ? (
        <>
          <span className="price__now">{taka(yourPrice)}</span>
          <s className="price__was" aria-label={`Normal price ${taka(price)}`}>{taka(price)}</s>
          <span className="badge badge--member">Member price</span>
        </>
      ) : (
        <>
          <span className="price__now">{taka(price)}</span>
          {memberPrice && Number(memberPrice) < Number(price) && (
            <span className="badge badge--member">Members {taka(memberPrice)}</span>
          )}
        </>
      )}
    </div>
  );
}
