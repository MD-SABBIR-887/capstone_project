/**
 * One fetch wrapper for every API call (plan.md section 9.1).
 * - adds the base URL, JSON headers, the JWT and the guest cart token
 * - on 401 refreshes the access token once and retries
 * - throws ApiError with the server's message and field errors
 */
import { API_BASE_URL, STORAGE_KEYS } from '../constant';

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data || {};
  }

  /**
   * Field errors as { field: "first message" }, e.g. { email: "A user with this email already exists." }.
   * `detail` and `non_field_errors` are form-level: they are in `message` instead.
   */
  get fields() {
    const out = {};
    Object.entries(this.data).forEach(([key, value]) => {
      if (key === 'detail' || key === 'non_field_errors') return;
      out[key] = Array.isArray(value) ? String(value[0]) : String(value);
    });
    return out;
  }
}

const storage = {
  get: (key) => {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set: (key, value) => {
    try { localStorage.setItem(key, value); } catch { /* private mode: stay logged in for this tab only */ }
  },
  remove: (key) => {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
  },
};

export const tokens = {
  access: () => storage.get(STORAGE_KEYS.access),
  refresh: () => storage.get(STORAGE_KEYS.refresh),
  save: ({ access, refresh }) => {
    if (access) storage.set(STORAGE_KEYS.access, access);
    if (refresh) storage.set(STORAGE_KEYS.refresh, refresh);
  },
  clear: () => {
    storage.remove(STORAGE_KEYS.access);
    storage.remove(STORAGE_KEYS.refresh);
  },
};

export const cartToken = {
  get: () => storage.get(STORAGE_KEYS.cartToken),
  set: (value) => storage.set(STORAGE_KEYS.cartToken, value),
  clear: () => storage.remove(STORAGE_KEYS.cartToken),
};

function messageFrom(data, status) {
  if (data?.detail) return String(data.detail);
  if (data && typeof data === 'object') {
    const first = Object.values(data)[0];
    if (Array.isArray(first) && first.length) return String(first[0]);
  }
  if (status === 0) return 'Cannot reach the server. Check your connection and try again.';
  if (status >= 500) return 'Something went wrong on our side. Please try again.';
  return 'Something went wrong. Please try again.';
}

let refreshing = null; // share one refresh between parallel 401s

async function refreshAccessToken() {
  const refresh = tokens.refresh();
  if (!refresh) return false;
  refreshing ??= fetch(`${API_BASE_URL}/auth/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
    .then(async (res) => {
      if (!res.ok) {
        tokens.clear();
        return false;
      }
      tokens.save(await res.json()); // the server rotates the refresh token too
      return true;
    })
    .catch(() => false)
    .finally(() => { refreshing = null; });
  return refreshing;
}

export async function api(path, { method = 'GET', body, auth = true, retry = true } = {}) {
  const headers = { Accept: 'application/json' };
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  const access = tokens.access();
  if (auth && access) headers.Authorization = `Bearer ${access}`;
  const guestCart = cartToken.get();
  if (guestCart) headers['X-Cart-Token'] = guestCart;

  let res;
  try {
    res = await fetch(API_BASE_URL + path, {
      method,
      headers,
      body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(messageFrom(null, 0), 0, null);
  }

  if (res.status === 401 && auth && access && retry && (await refreshAccessToken())) {
    return api(path, { method, body, auth, retry: false });
  }

  const data = res.status === 204 || res.status === 205 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(messageFrom(data, res.status), res.status, data);
  return data;
}

/** A file download that needs the login (e.g. the CSV export). Returns { blob, filename }. */
export async function apiBlob(path, { retry = true } = {}) {
  const access = tokens.access();
  let res;
  try {
    res = await fetch(API_BASE_URL + path, { headers: access ? { Authorization: `Bearer ${access}` } : {} });
  } catch {
    throw new ApiError(messageFrom(null, 0), 0, null);
  }
  if (res.status === 401 && access && retry && (await refreshAccessToken())) return apiBlob(path, { retry: false });
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(messageFrom(data, res.status), res.status, data);
  }
  const match = /filename="?([^";]+)"?/.exec(res.headers.get('Content-Disposition') || '');
  return { blob: await res.blob(), filename: match ? match[1] : 'download' };
}
