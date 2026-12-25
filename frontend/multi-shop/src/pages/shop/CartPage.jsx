import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { clearCart, getCart, removeCartItem, updateCartItem } from '../../api/cart';
import TealSummary from '../../components/checkout/TealSummary';
import ProductImage from '../../components/shop/ProductImage';
import { EmptyState, ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import Icon from '../../components/ui/Icon';
import { DELIVERY_ZONES, ROUTES } from '../../constant';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import { taka, usedLabel } from '../../utils/format';

const MAX_QTY = 99;

/** /cart — server-priced cart grouped by seller (FR-22, FR-23). */
export default function CartPage() {
  const navigate = useNavigate();
  const { syncCart, notify } = useShop();
  const [zone, setZone] = useState('');
  const { data: loaded, error, loading, reload } = useApi(() => getCart(zone), [zone]);
  const [override, setOverride] = useState(null); // the cart returned by the last change, until the next load
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState('');
  const cart = override && override.zone === zone ? override.cart : loaded;

  async function change(itemId, fn) {
    setBusy(itemId);
    setMessage('');
    try {
      const next = await fn();
      setOverride({ zone, cart: next });
      syncCart(next);
    } catch (err) {
      setMessage(err.fields.quantity || err.message);
    } finally {
      setBusy(null);
    }
  }

  async function emptyCart() {
    setBusy('all');
    try {
      await clearCart();
      syncCart(0);
      setOverride(null);
      reload();
      notify('Your cart is empty now.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(null);
    }
  }

  if (loading && !cart) return <div className="container section"><div className="skeleton skeleton--block" /></div>;
  if (error && !cart) return <div className="container section"><ErrorState error={error} onRetry={reload} /></div>;

  if (!cart.item_count) {
    return (
      <div className="container section">
        <h1 className="page-title">Your cart</h1>
        <EmptyState icon="cart" title="Your cart is empty">
          Find something you like and add it here. <Link to={ROUTES.shop}>Browse products</Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="container section">
      <div className="page-head">
        <h1 className="page-title">Your cart</h1>
        <span className="muted">{cart.item_count} {cart.item_count === 1 ? 'item' : 'items'} from {cart.groups.length} {cart.groups.length === 1 ? 'seller' : 'sellers'}</span>
      </div>

      {cart.warnings?.map((w) => <Alert key={w} tone="info">{w}</Alert>)}
      {message && <Alert tone="error">{message}</Alert>}

      <div className="cart-layout">
        <div className="cart-groups">
          {cart.groups.map((group) => (
            <section key={group.store.slug} className="cart-group" aria-label={group.store.name}>
              <header className="cart-group__head">
                <Link to={ROUTES.store(group.store.slug)} className="cart-group__store"><Icon name="store" size={18} />{group.store.name}</Link>
                <span className="muted">Delivery {taka(group.shipping)} · ships on its own</span>
              </header>
              <ul className="cart-lines">
                {group.items.map((item) => (
                  <li key={item.id} className="cart-line">
                    <Link to={ROUTES.product(item.product.slug)} className="cart-line__img" tabIndex={-1} aria-hidden="true">
                      <ProductImage src={item.product.image} alt="" ratio="1 / 1" iconSize={30} />
                    </Link>
                    <div className="cart-line__info">
                      <Link to={ROUTES.product(item.product.slug)} className="cart-line__title">{item.product.title}</Link>
                      {item.variant && <span className="muted">Option: {item.variant.name}</span>}
                      {usedLabel(item.product.condition) && <span className="badge badge--used badge--inline">{usedLabel(item.product.condition)}</span>}
                      <span className="cart-line__price">
                        {taka(item.unit_price)} each
                        {Number(item.regular_price) > Number(item.unit_price) && <s>{taka(item.regular_price)}</s>}
                      </span>
                    </div>
                    <div className="qty qty--small" role="group" aria-label={`Quantity of ${item.product.title}`}>
                      <button type="button" className="qty__btn" disabled={busy === item.id}
                        onClick={() => change(item.id, () => updateCartItem(item.id, item.quantity - 1))}
                        aria-label={item.quantity === 1 ? 'Remove' : 'One less'}>−</button>
                      <span className="qty__value">{item.quantity}</span>
                      <button type="button" className="qty__btn" disabled={busy === item.id || item.quantity >= MAX_QTY}
                        onClick={() => change(item.id, () => updateCartItem(item.id, item.quantity + 1))} aria-label="One more">+</button>
                    </div>
                    <div className="cart-line__total">
                      <strong>{taka(item.line_total)}</strong>
                      <button type="button" className="link-btn link-btn--muted" disabled={busy === item.id}
                        onClick={() => change(item.id, () => removeCartItem(item.id))}>Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <div className="cart-tools">
            <label htmlFor="cart-zone" className="results__sort">Deliver to
              <select id="cart-zone" value={zone || cart.delivery_zone} onChange={(e) => setZone(e.target.value)}>
                {DELIVERY_ZONES.map((z) => <option key={z.value} value={z.value}>{z.label}</option>)}
              </select>
            </label>
            <span className="muted">The exact fee follows your address at checkout.</span>
            <button type="button" className="link-btn link-btn--muted cart-tools__clear" onClick={emptyCart} disabled={busy === 'all'}>Empty cart</button>
          </div>
        </div>

        <div className="cart-summary">
          <TealSummary
            cart={cart}
            title="Order summary"
            compactItems
            action={{ label: 'Go to checkout', onClick: () => navigate(ROUTES.checkout) }}
            footnote={cart.is_member_pricing ? 'Member prices applied.' : 'Members pay less. Join from the membership page.'}
          />
        </div>
      </div>
    </div>
  );
}
