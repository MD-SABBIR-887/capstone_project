import { taka, usedLabel } from '../../utils/format';
import Button from '../ui/Button';
import ProductImage from '../shop/ProductImage';

/**
 * The teal order summary (approved design "Steps + teal summary").
 * `cart` is the GET cart/ payload. The action button is optional (Cart: "Go to checkout"; Checkout: "Pay").
 */
export default function TealSummary({ cart, title = 'Your order', action, footnote, compactItems = false }) {
  const lines = cart.groups.flatMap((g) => g.items.map((item) => ({ ...item, store: g.store })));
  const regular = Number(cart.subtotal) + Number(cart.discount_total);
  return (
    <aside className="teal-summary" aria-label="Order summary">
      <h2 className="teal-summary__title">{title}</h2>
      {!compactItems && (
        <ul className="teal-summary__lines">
          {lines.map((l) => (
            <li key={l.id} className="teal-summary__line">
              <span className="teal-summary__thumb">
                <ProductImage src={l.product.image} alt="" ratio="1 / 1" iconSize={24} />
                <span className="teal-summary__qty" aria-label={`Quantity ${l.quantity}`}>{l.quantity}</span>
              </span>
              <span className="teal-summary__name">
                <span>{l.product.title}{l.variant ? ` · ${l.variant.name}` : ''}</span>
                <span className="teal-summary__store">{l.store.name}{usedLabel(l.product.condition) && ` · ${usedLabel(l.product.condition)}`}</span>
              </span>
              <strong className="teal-summary__amount">{taka(l.line_total)}</strong>
            </li>
          ))}
        </ul>
      )}
      <div className="teal-summary__rule" />
      <dl className="teal-summary__totals">
        <div><dt>Items ({cart.item_count})</dt><dd>{taka(regular)}</dd></div>
        {Number(cart.discount_total) > 0 && (
          <div className="teal-summary__saving"><dt>Member savings</dt><dd>−{taka(cart.discount_total)}</dd></div>
        )}
        {cart.groups.map((g) => (
          <div key={g.store.slug}><dt>Delivery · {g.store.name}</dt><dd>{taka(g.shipping)}</dd></div>
        ))}
      </dl>
      <div className="teal-summary__rule" />
      <div className="teal-summary__total"><strong>Total</strong><strong className="teal-summary__grand">{taka(cart.grand_total)}</strong></div>
      {action && (
        <Button className="btn--summary" onClick={action.onClick} disabled={action.disabled} loading={action.loading}>
          {action.label}
        </Button>
      )}
      {footnote && <p className="teal-summary__note">{footnote}</p>}
    </aside>
  );
}
