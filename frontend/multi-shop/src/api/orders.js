/** Checkout and the customer's orders (backend/api.md "orders" + "reviews"). */
import { api } from './client';

/**
 * Logged in: { address_id } or { address }. Guest: { email, address }.
 * Returns { order_number, grand_total, payment_method, status, client_secret }.
 */
export const placeOrder = (body) => api('/checkout/', { method: 'POST', body });

export const getOrders = (page = 1) => api(`/orders/?page=${page}`);
export const getOrder = (number) => api(`/orders/${encodeURIComponent(number)}/`);

/** vendorOrderId omitted = cancel every part not shipped yet. */
export const cancelOrder = (number, vendorOrderId, reason) =>
  api(`/orders/${encodeURIComponent(number)}/cancel/`, {
    method: 'POST',
    body: { ...(vendorOrderId ? { vendor_order_id: vendorOrderId } : {}), reason },
  });

/** items: [{ order_item_id, quantity }] */
export const requestReturn = (number, vendorOrderId, items, reason) =>
  api(`/orders/${encodeURIComponent(number)}/return/`, {
    method: 'POST',
    body: { vendor_order_id: vendorOrderId, items, reason },
  });

export const reviewProduct = (slug, orderItemId, rating, text) =>
  api(`/products/${encodeURIComponent(slug)}/reviews/`, {
    method: 'POST',
    body: { order_item_id: orderItemId, rating, text },
  });

export const reviewSeller = (number, vendorOrderId, rating, text) =>
  api(`/orders/${encodeURIComponent(number)}/seller-review/`, {
    method: 'POST',
    body: { vendor_order_id: vendorOrderId, rating, text },
  });
