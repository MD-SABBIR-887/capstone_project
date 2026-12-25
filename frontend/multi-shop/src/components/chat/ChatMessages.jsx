import { Link } from 'react-router-dom';

import { ROUTES } from '../../constant';
import { taka } from '../../utils/format';
import ProductImage from '../shop/ProductImage';

/** The bubbles + product cards of the Ask AI chat (used by the floating panel and the home hero). */
export default function ChatMessages({ messages, pending, intro }) {
  return (
    <div className="chat-messages" aria-live="polite">
      {!messages.length && intro && <div className="chat-bubble chat-bubble--model">{intro}</div>}
      {messages.map((m, i) => (
        <div key={i} className="chat-turn">
          <div className={`chat-bubble chat-bubble--${m.role}${m.failed ? ' chat-bubble--failed' : ''}`}>{m.text}</div>
          {m.products?.length > 0 && (
            <div className="chat-products">
              {m.products.map((p) => (
                <Link key={p.id} to={ROUTES.product(p.slug)} className="chat-product">
                  <ProductImage src={p.image} alt="" ratio="1 / 1" iconSize={22} className="chat-product__img" />
                  <span className="chat-product__text">
                    <span className="chat-product__title">{p.title}</span>
                    <span className="chat-product__price">{taka(p.your_price)} · {p.store.name}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}
      {pending && (
        <div className="chat-bubble chat-bubble--model chat-bubble--typing" aria-label="Assistant is typing">
          <span /><span /><span />
        </div>
      )}
    </div>
  );
}
