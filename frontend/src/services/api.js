const BASE = 'https://digital-electronic-trading-platform-2.onrender.com/api';

function getToken() {
  return localStorage.getItem('tt_token');
}

async function request(path, { method = 'GET', body, auth = true, isForm = false } = {}) {
  const headers = {};

  if (!isForm) {
    headers['Content-Type'] = 'application/json';
  }

  const token = getToken();

  if (auth && token) {
    headers['Authorization'] = `Token ${token}`;
  }

  let res;

  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body
        ? (isForm ? body : JSON.stringify(body))
        : undefined,
    });
  } catch (e) {
    throw new Error(
      'Cannot reach the server. Please check your connection and try again.'
    );
  }

  let data = null;
  const text = await res.text();

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      (data && (data.error || data.detail)) ||
      'Something went wrong. Please try again.';

    const err = new Error(message);
    err.status = res.status;
    err.data = data;

    throw err;
  }

  return data;
}

export const api = {
  get: (path) =>
    request(path, {
      method: 'GET',
    }),

  post: (path, body, opts = {}) =>
    request(path, {
      method: 'POST',
      body,
      ...opts,
    }),

  patch: (path, body) =>
    request(path, {
      method: 'PATCH',
      body,
    }),

  del: (path, body) =>
    request(path, {
      method: 'DELETE',
      body,
    }),
};

export function setToken(token) {
  if (token) {
    localStorage.setItem('tt_token', token);
  } else {
    localStorage.removeItem('tt_token');
  }
}

export function getStoredToken() {
  return getToken();
}