/** Catalog, stores, plans, tracking and chat (backend/api.md). Logged-in calls send the token so members see member prices. */
import { api } from './client';

const query = (params = {}) => {
  const clean = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return clean.length ? `?${new URLSearchParams(clean)}` : '';
};

// Products and categories
export const getCategories = () => api('/categories/');
export const getProducts = (params) => api(`/products/${query(params)}`);
export const getProduct = (slug) => api(`/products/${encodeURIComponent(slug)}/`);
export const getProductReviews = (slug, params) => api(`/products/${encodeURIComponent(slug)}/reviews/${query(params)}`);
export const reportProduct = (slug, reason, details) =>
  api(`/products/${encodeURIComponent(slug)}/report/`, { method: 'POST', body: { reason, details } });

// Stores
export const getStore = (slug) => api(`/stores/${encodeURIComponent(slug)}/`);
export const getStoreReviews = (slug, params) => api(`/stores/${encodeURIComponent(slug)}/reviews/${query(params)}`);

// Membership
export const getPlans = () => api('/plans/', { auth: false });
export const getMySubscription = () => api('/subscriptions/me/');
export const startSubscriptionCheckout = (planId) =>
  api('/subscriptions/checkout/', { method: 'POST', body: { plan_id: planId } });
export const openBillingPortal = () => api('/subscriptions/portal/', { method: 'POST' });

// Guest order tracking
export const trackOrder = (number, email) => api(`/orders/track/${query({ number, email })}`, { auth: false });

// Ask AI
export const sendChat = (message, history) => api('/chat/', { method: 'POST', body: { message, history } });
