import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { getAddresses } from '../../api/account';
import { getCart } from '../../api/cart';
import { placeOrder } from '../../api/orders';
import AddressForm from '../../components/account/AddressForm';
import TealSummary from '../../components/checkout/TealSummary';
import Logo from '../../components/Logo';
import ProductImage from '../../components/shop/ProductImage';
import { EmptyState, ErrorState } from '../../components/shop/States';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Icon from '../../components/ui/Icon';
import TextField from '../../components/ui/TextField';
import { COLORS, FONTS, ROUTES } from '../../constant';
import { useAuth } from '../../context/useAuth';
import { useShop } from '../../context/useShop';
import { useApi } from '../../hooks/useApi';
import { cardPaymentsEnabled, getStripe } from '../../lib/stripe';
import { addressLine, EMPTY_ADDRESS, toApiBody, validateAddress, zoneLabel } from '../../utils/address';
import { taka, usedLabel } from '../../utils/format';

const STEPS = ['Address', 'Items', 'Payment'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Stepper({ step }) {
  return (
    <ol className="stepper" aria-label="Checkout steps">
      {STEPS.map((name, i) => {
        const n = i + 1;
        const state = n < step ? 'done' : n === step ? 'now' : 'todo';
        return (
          <li key={name} className={`stepper__step stepper__step--${state}`} aria-current={state === 'now' ? 'step' : undefined}>
            {i > 0 && <span className="stepper__line" aria-hidden="true" />}
            <span className="stepper__dot">{state === 'done' ? <Icon name="check" size={14} strokeWidth={3} /> : n}</span>
            {name}
          </li>
        );
      })}
    </ol>
  );
}

function DoneStep({ title, summary, onChange }) {
  return (
    <section className="step step--done">
      <span className="step__tick"><Icon name="check" size={15} strokeWidth={3} /></span>
      <span className="step__summary"><strong>{title}</strong><span>{summary}</span></span>
      <button type="button" className="link-btn" onClick={onChange}>Change</button>
    </section>
  );
}

function TodoStep({ n, title }) {
  return (
    <section className="step step--todo" aria-disabled="true">
      <span className="step__num">{n}</span><strong>{title}</strong>
    </section>
  );
}

/** Card field from Stripe.js (mounted only on the payment step). */
function CardField({ cardRef, onError }) {
  const box = useRef(null);
  useEffect(() => {
    let card = null;
    let active = true;
    getStripe().then((stripe) => {
      if (!active || !stripe || !box.current) return;
      card = stripe.elements().create('card', {
        hidePostalCode: true,
        style: { base: { fontFamily: FONTS.body, fontSize: '16px', color: COLORS.ink, '::placeholder': { color: COLORS.subtle } },
          invalid: { color: COLORS.danger } },
      });
      card.mount(box.current);
      card.on('change', (e) => onError(e.error ? e.error.message : ''));
      cardRef.current = card;
    });
    return () => {
      active = false;
      cardRef.current = null;
      card?.destroy();
    };
  }, [cardRef, onError]);
  return <div ref={box} className="card-field" />;
}

/** /checkout — approved design: steps on the left, teal summary with the Pay button on the right (plan.md 3.13). */
export default function CheckoutPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { syncCart } = useShop();

  const [step, setStep] = useState(1);
  const [chosenId, setChosenId] = useState(null); // saved address id, or 'new'
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [pay, setPay] = useState(cardPaymentsEnabled ? 'card' : 'cod');
  const [note, setNote] = useState('');
  const [cardError, setCardError] = useState('');
  const [message, setMessage] = useState('');
  const [warnings, setWarnings] = useState([]);
  const [placing, setPlacing] = useState(false);
  const [pending, setPending] = useState(null); // a card order that still needs payment: { number, secret }
  const [cartVersion, setCartVersion] = useState(0);
  const cardRef = useRef(null);

  const { data: addresses } = useApi(() => (user ? getAddresses() : []), [user?.id]);
  const saved = addresses || [];
  const fallbackId = saved.find((a) => a.is_default)?.id ?? saved[0]?.id ?? 'new';
  const selectedId = chosenId ?? fallbackId;
  const selected = saved.find((a) => a.id === selectedId);
  const zone = selected ? selected.upazila.delivery_zone : newAddress.delivery_zone;

  const { data: cart, error: cartError, reload } = useApi(() => getCart(zone || undefined), [zone, cartVersion]);

  function continueFromAddress() {
    const found = selected ? {} : validateAddress(newAddress);
    if (!user && !EMAIL_PATTERN.test(email.trim())) found.email = 'Enter your email so we can send the order details.';
    setErrors(found);
    if (!Object.keys(found).length) setStep(2);
  }

  async function payForOrder(number, secret) {
    const stripe = await getStripe();
    const name = selected?.full_name || newAddress.full_name;
    const result = await stripe.confirmCardPayment(secret, {
      payment_method: { card: cardRef.current, billing_details: { name, email: user?.email || email.trim() } },
    });
    if (result.error) {
      setPending({ number, secret });
      setMessage(`${result.error.message} Your order ${number} is saved; you can try the card again.`);
      return false;
    }
    return true;
  }

  async function submit() {
    setMessage('');
    setWarnings([]);
    if (pay === 'card' && !cardRef.current) {
      setMessage('Card payment is still loading. Please wait a moment.');
      return;
    }
    setPlacing(true);
    try {
      let number = pending?.number;
      let secret = pending?.secret;
      if (!number) {
        const body = {
          payment_method: pay,
          customer_note: note.trim(),
          ...(selected ? { address_id: selected.id } : { address: toApiBody(newAddress) }),
          ...(user ? {} : { email: email.trim() }),
        };
        const order = await placeOrder(body);
        number = order.order_number;
        secret = order.client_secret;
        syncCart(0); // the server empties the cart once the order exists
      }
      if (pay === 'card' && !(await payForOrder(number, secret))) return;
      navigate(ROUTES.orderPlaced(number), {
        replace: true,
        state: { guestEmail: user ? null : email.trim(), paymentMethod: pay },
      });
    } catch (err) {
      if (err.data?.warnings) {
        setWarnings(err.data.warnings);
        setMessage(err.data.detail);
        setCartVersion((v) => v + 1);
        setStep(2);
      } else if (err.data?.address || err.fields.address_id) {
        const first = (v) => (Array.isArray(v) ? String(v[0]) : String(v));
        setErrors(err.data.address
          ? Object.fromEntries(Object.entries(err.data.address).map(([k, v]) => [k, first(v)]))
          : { address_id: err.fields.address_id });
        setStep(1);
        setMessage('Please check the address.');
      } else if (err.status === 503) {
        setMessage('Card payments are not available right now. Choose cash on delivery or try later.');
      } else {
        setMessage(err.message);
      }
    } finally {
      setPlacing(false);
    }
  }

  if (cartError) return <div className="container section"><ErrorState error={cartError} onRetry={reload} /></div>;
  if (cart && !cart.item_count && !pending) {
    return (
      <div className="container section">
        <EmptyState icon="cart" title="Your cart is empty">Add something first. <Link to={ROUTES.shop}>Browse products</Link></EmptyState>
      </div>
    );
  }

  const addressSummary = selected
    ? `${selected.full_name} · ${addressLine(selected)}`
    : `${newAddress.full_name} · ${newAddress.line1}${zone ? ` · ${zoneLabel(zone)}` : ''}`;
  const sellers = cart?.groups.length || 0;
  const payLabel = pending ? 'Try the card again' : pay === 'card' ? `Pay ${taka(cart?.grand_total)}` : `Place order · ${taka(cart?.grand_total)}`;

  return (
    <div className="checkout">
      <main className="checkout__main">
        <div className="checkout__top">
          <Logo />
          <span className="checkout__secure"><Icon name="lock" size={16} strokeWidth={2.2} />Secure checkout</span>
          <Link to={ROUTES.cart}>Back to cart</Link>
        </div>
        <Stepper step={step} />
        {message && <Alert tone="error">{message}</Alert>}
        {warnings.map((w) => <Alert key={w} tone="info">{w}</Alert>)}

        {/* 1. Address */}
        {step > 1 ? (
          <DoneStep title="Delivery address" summary={user ? addressSummary : `${email} · ${addressSummary}`} onChange={() => setStep(1)} />
        ) : (
          <section className="step step--open">
            <h1 className="step__title">1. Where should it go?</h1>
            {!user && (
              <>
                <TextField id="co-email" label="Email for order updates" type="email" autoComplete="email" value={email}
                  onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: undefined })); }} error={errors.email} />
                <p className="muted step__hint">Have an account? <Link to={`${ROUTES.login}?next=${ROUTES.checkout}`}>Log in</Link> to use saved addresses.</p>
              </>
            )}
            {saved.length > 0 && (
              <div role="radiogroup" aria-label="Saved addresses" className="choice-list">
                {saved.map((a) => (
                  <button key={a.id} type="button" role="radio" aria-checked={selectedId === a.id}
                    className={`choice${selectedId === a.id ? ' choice--on' : ''}`} onClick={() => setChosenId(a.id)}>
                    <span className="choice__dot" aria-hidden="true" />
                    <span className="choice__body"><strong>{a.full_name}</strong><span>{addressLine(a)} · {a.phone}</span></span>
                    <span className="choice__tag">{zoneLabel(a.upazila.delivery_zone)}</span>
                  </button>
                ))}
                <button type="button" role="radio" aria-checked={selectedId === 'new'}
                  className={`choice${selectedId === 'new' ? ' choice--on' : ''}`} onClick={() => setChosenId('new')}>
                  <span className="choice__dot" aria-hidden="true" /><span className="choice__body"><strong>Use a new address</strong></span>
                </button>
              </div>
            )}
            {!selected && (
              <AddressForm value={newAddress} onChange={(v) => { setNewAddress(v); setErrors({}); }} errors={errors} idPrefix="co" />
            )}
            {errors.address_id && <Alert tone="error">{errors.address_id}</Alert>}
            <Button onClick={continueFromAddress} className="step__next">Continue to items</Button>
          </section>
        )}

        {/* 2. Items */}
        {step > 2 && (
          <DoneStep title={`${cart?.item_count} items from ${sellers} ${sellers === 1 ? 'seller' : 'sellers'}`}
            summary={cart?.groups.map((g) => g.store.name).join(' · ')} onChange={() => setStep(2)} />
        )}
        {step === 2 && cart && (
          <section className="step step--open">
            <h1 className="step__title">2. Check your items</h1>
            {cart.groups.map((g) => (
              <div key={g.store.slug} className="step-group">
                <div className="step-group__head"><strong>{g.store.name}</strong><span className="muted">Delivery {taka(g.shipping)} · ships on its own</span></div>
                {g.items.map((item) => (
                  <div key={item.id} className="step-item">
                    <ProductImage src={item.product.image} alt="" ratio="1 / 1" iconSize={26} className="step-item__img" />
                    <span className="step-item__name">
                      <strong>{item.product.title}</strong>
                      <span className="muted">{item.variant ? `Option ${item.variant.name} · ` : ''}Qty {item.quantity}{usedLabel(item.product.condition) && ` · ${usedLabel(item.product.condition)}`}</span>
                    </span>
                    <span className="step-item__price">
                      <strong>{taka(item.line_total)}</strong>
                      {Number(item.regular_price) > Number(item.unit_price) && <s>{taka(Number(item.regular_price) * item.quantity)}</s>}
                    </span>
                  </div>
                ))}
              </div>
            ))}
            <div className="step__actions">
              <Button onClick={() => setStep(3)}>Continue to payment</Button>
              <button type="button" className="link-btn" onClick={() => setStep(1)}>Back</button>
              <Link to={ROUTES.cart} className="step__edit">Edit cart</Link>
            </div>
          </section>
        )}
        {step < 2 && <TodoStep n={2} title="Items" />}

        {/* 3. Payment */}
        {step === 3 && (
          <section className="step step--open">
            <h1 className="step__title">3. How do you want to pay?</h1>
            <div role="radiogroup" aria-label="Payment method" className="pay-options">
              {cardPaymentsEnabled && (
                <button type="button" role="radio" aria-checked={pay === 'card'} disabled={Boolean(pending)}
                  className={`pay-option${pay === 'card' ? ' pay-option--on' : ''}`} onClick={() => setPay('card')}>
                  <Icon name="card" size={26} /><strong>Pay by card now</strong><span>Visa, Mastercard, Amex. Secured by Stripe.</span>
                </button>
              )}
              <button type="button" role="radio" aria-checked={pay === 'cod'} disabled={Boolean(pending)}
                className={`pay-option${pay === 'cod' ? ' pay-option--on' : ''}`} onClick={() => setPay('cod')}>
                <Icon name="cash" size={26} /><strong>Cash on delivery</strong>
                <span>{sellers > 1 ? `Pay each courier: ${cart.groups.map((g) => taka(Number(g.subtotal) + Number(g.shipping))).join(' + ')}` : 'Pay the courier when it arrives.'}</span>
              </button>
            </div>
            {!cardPaymentsEnabled && <p className="muted step__hint">Card payment is not set up on this site yet.</p>}
            {pay === 'card' && (
              <div className="field">
                <span className="field__label">Card details</span>
                <CardField cardRef={cardRef} onError={setCardError} />
                {cardError && <p className="field__error">{cardError}</p>}
              </div>
            )}
            {!pending && (
              <TextField id="co-note" label="Note for the sellers (optional)" value={note} maxLength={500}
                onChange={(e) => setNote(e.target.value)} placeholder="e.g. Call before delivery" />
            )}
            {!pending && <button type="button" className="link-btn step__back" onClick={() => setStep(2)}>Back to items</button>}
          </section>
        )}
        {step < 3 && <TodoStep n={3} title="Payment" />}
      </main>

      <div className="checkout__side">
        {cart ? (
          <TealSummary
            cart={cart}
            action={{ label: step < 3 ? 'Finish the steps to pay' : payLabel, onClick: submit, disabled: step < 3, loading: placing }}
            footnote="Prices and stock are checked again when you pay."
          />
        ) : (
          <div className="teal-summary teal-summary--loading" aria-busy="true">Loading your order…</div>
        )}
      </div>
    </div>
  );
}
