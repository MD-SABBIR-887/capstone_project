import { useState } from 'react';
import { Link } from 'react-router-dom';

import { getCategories, getPlans, getProducts, getStore } from '../api/catalog';
import ProductCard from '../components/shop/ProductCard';
import Stars from '../components/shop/Stars';
import { EmptyState, ErrorState, ProductGridSkeleton } from '../components/shop/States';
import Icon from '../components/ui/Icon';
import { HOME_PRODUCT_COUNT, ROUTES } from '../constant';
import { useShop } from '../context/useShop';
import { useApi } from '../hooks/useApi';
import { categoryIcon } from '../utils/categoryIcon';
import { taka } from '../utils/format';

const HOME_SORTS = [
  { value: '-created_at', label: 'Newest' },
  { value: '-popularity', label: 'Popular' },
  { value: 'price', label: 'Price: low to high' },
];

const PROMPTS = [
  'A birthday gift for my sister under ৳2000',
  'Is Rahim Fashion a good seller?',
  'What price should I set for a cotton T-shirt?',
];

function Hero() {
  const { chat } = useShop();
  return (
    <section className="container hero">
      <div className="hero__text">
        <p className="eyebrow">Delivered to all 64 districts</p>
        <h1 className="hero__title">Hundreds of local sellers. One cart. One payment.</h1>
        <p className="hero__lead">
          Pay by card or cash on delivery. Each seller ships their part, and you follow every package on one order page.
        </p>
        <div className="hero__actions">
          <Link to={ROUTES.shop} className="btn btn--primary btn--large">Start shopping</Link>
          <Link to={ROUTES.sell} className="btn btn--outline btn--large">Open your store free</Link>
        </div>
        <ul className="hero__checks">
          {['Cash on delivery', 'Returns within 7 days', 'Guest checkout'].map((t) => (
            <li key={t}><Icon name="check" size={18} strokeWidth={2.2} />{t}</li>
          ))}
        </ul>
      </div>

      <div className="ai-card">
        <div className="ai-card__head">
          <span className="ai-card__badge"><Icon name="chat" size={18} strokeWidth={2} /></span>
          <span className="ai-card__title">
            <strong>Ask AI</strong>
            <span>Finds products, checks sellers, suggests prices</span>
          </span>
        </div>
        <div className="ai-card__body">
          <p className="ai-card__lead">Not sure what to buy? Ask in your own words. Try one of these:</p>
          {PROMPTS.map((p) => (
            <button key={p} type="button" className="ai-card__prompt" onClick={() => chat.ask(p)} disabled={chat.pending}>
              {p}<Icon name="send" size={16} strokeWidth={2} />
            </button>
          ))}
        </div>
        <form className="ai-card__foot" onSubmit={(e) => {
          e.preventDefault();
          const input = e.currentTarget.elements.namedItem('hero-ask');
          chat.ask(input.value);
          input.value = '';
        }}>
          <label htmlFor="hero-ask" className="visually-hidden">Ask AI</label>
          <input id="hero-ask" name="hero-ask" type="text" maxLength={500} autoComplete="off"
            placeholder="Ask about a product or a seller" className="chat-input__field" />
          <button type="submit" className="chat-input__send" aria-label="Send" disabled={chat.pending}>
            <Icon name="send" size={18} strokeWidth={2} />
          </button>
        </form>
      </div>
    </section>
  );
}

function Categories() {
  const { data, error, loading } = useApi(getCategories, []);
  if (error || (!loading && !data?.length)) return null; // nothing to show yet
  return (
    <section className="container section">
      <div className="section__head">
        <h2 className="section__title">Shop by category</h2>
        <span className="section__links">
          <Link to={`${ROUTES.shop}?condition=used`}>Used & pre-owned</Link>
          <Link to={ROUTES.shop}>All products</Link>
        </span>
      </div>
      <div className="category-grid">
        {(data || []).slice(0, 6).map((cat) => (
          <Link key={cat.id} to={`${ROUTES.shop}?category=${cat.slug}`} className="category-tile">
            <Icon name={categoryIcon(cat.name)} size={30} strokeWidth={1.6} />
            <span className="category-tile__text">
              <span className="category-tile__name">{cat.name}</span>
              <span className="category-tile__sub">
                {cat.children.length ? cat.children.slice(0, 3).map((c) => c.name).join(', ') : 'Shop all'}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function NewThisWeek() {
  const [ordering, setOrdering] = useState(HOME_SORTS[0].value);
  const { data, error, loading, reload } = useApi(
    () => getProducts({ ordering, page_size: HOME_PRODUCT_COUNT }), [ordering],
  );
  return (
    <section className="container section">
      <div className="section__head">
        <h2 className="section__title">New this week</h2>
        <div className="chip-group" role="group" aria-label="Sort products">
          {HOME_SORTS.map((s) => (
            <button key={s.value} type="button" aria-pressed={ordering === s.value}
              className={`chip${ordering === s.value ? ' chip--active' : ''}`} onClick={() => setOrdering(s.value)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      {loading && <ProductGridSkeleton count={HOME_PRODUCT_COUNT} />}
      {error && <ErrorState error={error} onRetry={reload} />}
      {data && !data.results.length && (
        <EmptyState title="No products yet">Sellers are setting up. <Link to={ROUTES.sell}>Open your store</Link> and be the first.</EmptyState>
      )}
      {data?.results.length > 0 && (
        <>
          <div className="product-grid">
            {data.results.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
          <div className="section__more">
            <Link to={`${ROUTES.shop}?ordering=${ordering}`} className="btn btn--outline">See all {data.count} products</Link>
          </div>
        </>
      )}
    </section>
  );
}

function MembershipBand() {
  const { data: plans } = useApi(getPlans, []);
  const discount = plans?.[0]?.member_discount_percent;
  return (
    <section className="member-band">
      <div className="container member-band__inner">
        <div className="member-band__text">
          <span className="badge badge--member badge--caps">Membership</span>
          <h2 className="member-band__title">Member prices on everything, and products only members can buy.</h2>
          <p className="member-band__lead">
            {discount && Number(discount) > 0 ? `At least ${Number(discount)}% off where a seller has no member price. ` : ''}
            Cancel any time. Your benefits last until the end of the period you paid for.
          </p>
        </div>
        <div className="member-band__plans">
          {(plans || []).slice(0, 2).map((plan, i) => (
            <div key={plan.id} className={`plan-mini${i === 1 ? ' plan-mini--light' : ''}`}>
              <span className="plan-mini__name">{plan.name}</span>
              <span className="plan-mini__price">{taka(plan.price)}</span>
              <span className="plan-mini__per">per {plan.interval}</span>
            </div>
          ))}
          <Link to={ROUTES.membership} className="btn btn--member btn--large member-band__cta">Become a member</Link>
        </div>
      </div>
    </section>
  );
}

function TopSellers() {
  // There is no "list stores" API, so take the stores behind the most popular products.
  const { data: stores } = useApi(async () => {
    const popular = await getProducts({ ordering: '-popularity', page_size: 40 });
    const slugs = [...new Set(popular.results.map((p) => p.store.slug))].slice(0, 6);
    const all = await Promise.all(slugs.map((s) => getStore(s).catch(() => null)));
    return all.filter(Boolean).sort((a, b) => Number(b.rating_avg) - Number(a.rating_avg)).slice(0, 3);
  }, []);
  if (!stores?.length) return null;
  return (
    <section className="container section">
      <h2 className="section__title">Sellers buyers rate highest</h2>
      <div className="store-grid">
        {stores.map((s) => (
          <Link key={s.slug} to={ROUTES.store(s.slug)} className="store-tile">
            {s.logo
              ? <img src={s.logo} alt="" className="store-tile__logo" />
              : <span className="store-tile__initials" aria-hidden="true">{s.store_name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2)}</span>}
            <span className="store-tile__text">
              <span className="store-tile__name">{s.store_name}</span>
              <span className="store-tile__meta"><Stars value={s.rating_avg} count={s.review_count} compact /> · {s.product_count} products</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <Categories />
      <NewThisWeek />
      <MembershipBand />
      <TopSellers />
    </>
  );
}
