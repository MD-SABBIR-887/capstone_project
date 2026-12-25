/** Auth endpoints (backend/api.md "accounts"). Public calls send no token (auth: false). */
import { api, cartToken, tokens } from './client';

export async function login(email, password) {
  const data = await api('/auth/login/', { method: 'POST', body: { email, password }, auth: false });
  tokens.save(data);
  await mergeGuestCart();
  return data.user;
}

export async function loginWithGoogle(accessToken) {
  const data = await api('/auth/google/', { method: 'POST', body: { access_token: accessToken }, auth: false });
  tokens.save(data);
  await mergeGuestCart();
  return data.user;
}

/** Move a guest cart into the account (POST cart/merge/). Never blocks login. */
async function mergeGuestCart() {
  const token = cartToken.get();
  if (!token) return;
  try {
    await api('/cart/merge/', { method: 'POST', body: { cart_token: token } });
    cartToken.clear();
  } catch {
    /* the cart stays as a guest cart; the user can still log in */
  }
}

export async function logout() {
  const refresh = tokens.refresh();
  try {
    if (refresh) await api('/auth/logout/', { method: 'POST', body: { refresh } });
  } finally {
    tokens.clear();
  }
}

export const register = ({ email, password, firstName, lastName }) =>
  api('/auth/register/', {
    method: 'POST',
    body: { email, password, first_name: firstName, last_name: lastName },
    auth: false,
  });

export const verifyEmail = (key) => api('/auth/verify-email/', { method: 'POST', body: { key }, auth: false });

export const resendVerification = (email) =>
  api('/auth/resend-verification/', { method: 'POST', body: { email }, auth: false });

export const requestPasswordReset = (email) =>
  api('/auth/password-reset/', { method: 'POST', body: { email }, auth: false });

export const confirmPasswordReset = ({ uid, token, newPassword }) =>
  api('/auth/password-reset/confirm/', {
    method: 'POST',
    body: { uid, token, new_password: newPassword },
    auth: false,
  });

export const getMe = () => api('/auth/me/');
