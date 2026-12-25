/** Seller center endpoints (backend/api.md "vendors", "catalog", "orders", "payments", "dashboard"). */
import { api, apiBlob } from './client';

const query = (params = {}) => {
  const clean = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return clean.length ? `?${new URLSearchParams(clean)}` : '';
};

/** Send JSON, or multipart when a File is among the fields (logo, banner, image). */
function body(fields) {
  if (!Object.values(fields).some((v) => v instanceof File)) return fields;
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => { if (v !== undefined && v !== null) form.append(k, v); });
  return form;
}

// Store
/** What a new store gets right now: { commission_rate, listing_limit, orders_to_unlock, return_window_days, auto_approve }. */
export const getSellerTerms = () => api('/vendor/terms/');
export const applyForStore = (storeName, logo) => api('/vendor/apply/', { method: 'POST', body: body({ store_name: storeName, logo }) });
export const getMyStore = () => api('/vendor/store/');
export const updateMyStore = (fields) => api('/vendor/store/', { method: 'PATCH', body: body(fields) });
export const startStripeOnboarding = () => api('/vendor/stripe/onboard/', { method: 'POST' });
export const getStripeStatus = () => api('/vendor/stripe/status/');

// Dashboard + money
export const getStats = (period) => api(`/vendor/stats/${query({ period })}`);
export const getEarnings = () => api('/vendor/earnings/');

// Products
export const getMyProducts = (params) => api(`/vendor/products/${query(params)}`);
export const getMyProduct = (id) => api(`/vendor/products/${id}/`);
export const createProduct = (fields) => api('/vendor/products/', { method: 'POST', body: fields });
export const updateProduct = (id, fields) => api(`/vendor/products/${id}/`, { method: 'PATCH', body: fields });
/** 204 = deleted; 200 with {status: "archived"} = it had orders, so it was archived. */
export const deleteProduct = (id) => api(`/vendor/products/${id}/`, { method: 'DELETE' });

export const addVariant = (productId, fields) => api(`/vendor/products/${productId}/variants/`, { method: 'POST', body: fields });
export const updateVariant = (productId, variantId, fields) =>
  api(`/vendor/products/${productId}/variants/${variantId}/`, { method: 'PATCH', body: fields });
export const deleteVariant = (productId, variantId) =>
  api(`/vendor/products/${productId}/variants/${variantId}/`, { method: 'DELETE' });

export const uploadImage = (productId, file, position) =>
  api(`/vendor/products/${productId}/images/`, { method: 'POST', body: body({ image: file, position }) });
export const setImagePosition = (productId, imageId, position) =>
  api(`/vendor/products/${productId}/images/${imageId}/`, { method: 'PATCH', body: { position } });
export const deleteImage = (productId, imageId) => api(`/vendor/products/${productId}/images/${imageId}/`, { method: 'DELETE' });

export const importProducts = (file) => api('/vendor/products/import/', { method: 'POST', body: body({ file }) });
export const exportProducts = () => apiBlob('/vendor/products/export/');

// Orders
export const getVendorOrders = (params) => api(`/vendor/orders/${query(params)}`);
export const getVendorOrder = (id) => api(`/vendor/orders/${id}/`);
/** fields: { status?, tracking_number?, courier_name?, note? } */
export const updateVendorOrder = (id, fields) => api(`/vendor/orders/${id}/`, { method: 'PATCH', body: fields });

/** "Mark shipped" from paid/confirmed goes through "processing" first (the allowed order of steps). */
export async function markShipped(order, { trackingNumber = '', courier = '' } = {}) {
  if (order.status === 'paid' || order.status === 'confirmed') {
    await updateVendorOrder(order.id, { status: 'processing' });
  }
  return updateVendorOrder(order.id, { status: 'shipped', tracking_number: trackingNumber, courier_name: courier });
}
