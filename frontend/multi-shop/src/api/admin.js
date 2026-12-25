/** Admin endpoints (staff only): reports, seller approvals, reported listings, commission (backend/api.md). */
import { api } from './client';

const query = (params = {}) => {
  const clean = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return clean.length ? `?${new URLSearchParams(clean)}` : '';
};

/** from / to: "YYYY-MM-DD" (default: last 30 days). */
export const getReport = (from, to) => api(`/admin/reports/${query({ from, to })}`);

// Sellers
export const getAdminVendors = (params) => api(`/admin/vendors/${query(params)}`);
export const approveVendor = (id) => api(`/admin/vendors/${id}/approve/`, { method: 'POST' });
export const rejectVendor = (id, reason = '') => api(`/admin/vendors/${id}/reject/`, { method: 'POST', body: { reason } });
export const suspendVendor = (id, reason = '') => api(`/admin/vendors/${id}/suspend/`, { method: 'POST', body: { reason } });
/** rate: "5.00", "0" or null (= use the platform rate). */
export const setVendorCommission = (id, rate) =>
  api(`/admin/vendors/${id}/commission/`, { method: 'PATCH', body: { commission_rate: rate } });

// Platform settings
export const getSettings = () => api('/admin/settings/');
export const setPlatformCommission = (rate) => api('/admin/settings/', { method: 'PATCH', body: { default_commission_rate: rate } });

// Reported listings
export const getReportedListings = (params) => api(`/admin/reports/listings/${query(params)}`);
/** fields: { status?, admin_note?, hide_product? } */
export const updateReport = (id, fields) => api(`/admin/reports/listings/${id}/`, { method: 'PATCH', body: fields });
