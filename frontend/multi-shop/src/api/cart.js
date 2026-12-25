/** Cart and wishlist. Guests get a cart token from the server; we keep it so their cart survives a reload. */
import { api, cartToken, tokens } from './client';

function remember(cart) {
  if (cart?.cart_token && !tokens.access()) cartToken.set(cart.cart_token);
  return cart;
}

/** zone (optional): inside_dhaka | sub_dhaka | outside_dhaka, for the delivery estimate. */
export const getCart = (zone) => api(`/cart/${zone ? `?zone=${zone}` : ''}`).then(remember);

export const addToCart = (productId, variantId = null, quantity = 1) =>
  api('/cart/items/', {
    method: 'POST',
    body: { product_id: productId, variant_id: variantId, quantity },
  }).then(remember);

/** quantity 0 removes the line. Returns the full cart. */
export const updateCartItem = (itemId, quantity) =>
  api(`/cart/items/${itemId}/`, { method: 'PATCH', body: { quantity } }).then(remember);

export const removeCartItem = (itemId) => api(`/cart/items/${itemId}/`, { method: 'DELETE' }).then(remember);

export const clearCart = () => api('/cart/', { method: 'DELETE' });

export const getWishlist = () => api('/wishlist/');
export const addToWishlist = (productId) => api('/wishlist/', { method: 'POST', body: { product_id: productId } });
export const removeFromWishlist = (productId) => api(`/wishlist/${productId}/`, { method: 'DELETE' });
