// Small helper for calling the Fayidh API (Phase 5).
// In development Vite forwards /api to the Express server (see vite.config.js);
// in production the same server sends both the React app and the API.

const BASE = import.meta.env.VITE_API_URL || '/api';
const TOKEN_KEY = 'fayidh-token';

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {
      // storage blocked – the user stays logged in until the page is closed
    }
  },
};

export class ApiError extends Error {
  constructor(status, body) {
    super(body?.error || 'Something went wrong. Please try again.');
    this.status = status;
    this.code = body?.code;
    this.fields = body?.fields;
    this.body = body;
  }
}

// api('GET', '/listings') → parsed JSON, or throws ApiError with the server's message.
export async function api(method, path, body) {
  const token = tokenStore.get();
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, { error: 'Cannot reach the server. Check your connection and try again.' });
  }
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text };
  }
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

// Turns an ApiError into the { ok: false, error, code, fields } shape the pages use.
export const failure = (err) => ({ ok: false, error: err.message, code: err.code, fields: err.fields, status: err.status, body: err.body });
