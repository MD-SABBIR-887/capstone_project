import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import * as cartApi from '../api/cart';
import { sendChat } from '../api/catalog';
import { CHAT_HISTORY_LIMIT, ROUTES } from '../constant';
import { ShopContext } from './shop-context';
import { useAuth } from './useAuth';

const TOAST_MS = 3500;
const NO_IDS = new Set();
const CHAT_KEY = 'chatHistory'; // FR-54: chat history is kept in the browser only

function loadChat() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(CHAT_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveChat(messages) {
  try { sessionStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-30))); } catch { /* private mode */ }
}

/** Cart count, wishlist, toasts and the Ask AI panel, shared by every shop page. */
export function ShopProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);
  const [wishIds, setWishIds] = useState(NO_IDS);
  const [wishLoadedFor, setWishLoadedFor] = useState(null); // user id whose wishlist is loaded
  const [toast, setToast] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState(loadChat);
  const [chatPending, setChatPending] = useState(false);
  const messagesRef = useRef(messages);
  const toastTimer = useRef(null);

  const pushMessage = useCallback((message) => {
    const next = [...messagesRef.current, message];
    messagesRef.current = next;
    setMessages(next);
    saveChat(next);
  }, []);

  const ask = useCallback(async (text) => {
    const message = text.trim();
    if (!message) return;
    setChatOpen(true);
    // Only role + text go to the server, and only the last few messages (FR-48, FR-52).
    const history = messagesRef.current
      .filter((m) => !m.failed)
      .slice(-CHAT_HISTORY_LIMIT)
      .map(({ role, text: t }) => ({ role, text: t }));
    pushMessage({ role: 'user', text: message });
    setChatPending(true);
    try {
      const res = await sendChat(message, history);
      pushMessage({ role: 'model', text: res.reply, products: res.products || [] });
    } catch (err) {
      // 503 still carries a friendly reply; 429 has a detail message.
      pushMessage({ role: 'model', text: err.data?.reply || err.message, products: [], failed: true });
    } finally {
      setChatPending(false);
    }
  }, [pushMessage]);

  // Cart count: on load and whenever the user logs in or out (login merges the guest cart).
  useEffect(() => {
    let active = true;
    cartApi.getCart()
      .then((cart) => { if (active) setCartCount(cart.item_count || 0); })
      .catch(() => {});
    return () => { active = false; };
  }, [user]);

  // Wishlist ids, for the hearts on product cards.
  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    cartApi.getWishlist()
      .then((list) => { if (active) { setWishIds(new Set(list.map((p) => p.id))); setWishLoadedFor(user.id); } })
      .catch(() => {});
    return () => { active = false; };
  }, [user]);

  const notify = useCallback((text, tone = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ text, tone });
    toastTimer.current = setTimeout(() => setToast(null), TOAST_MS);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const goToLogin = useCallback(() => {
    navigate(`${ROUTES.login}?next=${encodeURIComponent(location.pathname + location.search)}`);
  }, [navigate, location]);

  const value = useMemo(() => {
    const ids = user ? wishIds : NO_IDS;
    return {
      cartCount,
      notify,
      goToLogin,
      /** Keep the header count in step after a cart change (pass the cart the API returned, or 0). */
      syncCart: (cart) => setCartCount(typeof cart === 'number' ? cart : cart?.item_count || 0),
      addItem: async (product, variantId = null, quantity = 1) => {
        const cart = await cartApi.addToCart(product.id, variantId, quantity);
        setCartCount(cart.item_count || 0);
        notify(`Added “${product.title}” to your cart.`);
        return cart;
      },
      isWished: (productId) => ids.has(productId),
      wishLoaded: Boolean(user) && wishLoadedFor === user.id,
      toggleWish: async (product) => {
        if (!user) {
          goToLogin();
          return;
        }
        const wished = ids.has(product.id);
        const next = new Set(ids);
        if (wished) next.delete(product.id); else next.add(product.id);
        setWishIds(next); // show it at once; undo if the server says no
        try {
          if (wished) await cartApi.removeFromWishlist(product.id);
          else await cartApi.addToWishlist(product.id);
          notify(wished ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
        } catch (err) {
          setWishIds(ids);
          notify(err.message, 'error');
        }
      },
      chat: {
        open: chatOpen,
        messages,
        pending: chatPending,
        ask,
        show: () => setChatOpen(true),
        hide: () => setChatOpen(false),
        clear: () => {
          messagesRef.current = [];
          setMessages([]);
          saveChat([]);
        },
      },
    };
  }, [cartCount, wishIds, wishLoadedFor, user, chatOpen, messages, chatPending, ask, notify, goToLogin]);

  return (
    <ShopContext.Provider value={value}>
      {children}
      {toast && (
        <div className={`toast toast--${toast.tone}`} role={toast.tone === 'error' ? 'alert' : 'status'}>
          {toast.text}
        </div>
      )}
    </ShopContext.Provider>
  );
}
