/** Profile, password, addresses and the location lists behind the address form. */
import { api } from './client';

/** fields: { first_name, last_name, phone } and optionally avatar (a File). */
export function updateMe(fields) {
  if (fields.avatar instanceof File) {
    const form = new FormData();
    Object.entries(fields).forEach(([k, v]) => { if (v !== undefined && v !== null) form.append(k, v); });
    return api('/auth/me/', { method: 'PATCH', body: form });
  }
  return api('/auth/me/', { method: 'PATCH', body: fields });
}

export const changePassword = (oldPassword, newPassword) =>
  api('/auth/password-change/', { method: 'POST', body: { old_password: oldPassword, new_password: newPassword } });

// Addresses (the server answers with nested names; it takes IDs)
export const getAddresses = () => api('/addresses/');
export const createAddress = (body) => api('/addresses/', { method: 'POST', body });
export const updateAddress = (id, body) => api(`/addresses/${id}/`, { method: 'PATCH', body });
export const deleteAddress = (id) => api(`/addresses/${id}/`, { method: 'DELETE' });

// Locations (public, cached by the server for a day)
export const getDivisions = () => api('/locations/divisions/', { auth: false });
export const getDistricts = (divisionId) => api(`/locations/districts/?division=${divisionId}`, { auth: false });
export const getUpazilas = (districtId) => api(`/locations/upazilas/?district=${districtId}`, { auth: false });
export const searchAreas = (q) => api(`/locations/search/?q=${encodeURIComponent(q)}`, { auth: false });
