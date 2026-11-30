// Single place that talks to the Express backend (api.ncrbrix.com).
//
// Auth: the backend sets httpOnly cookies AND returns the access token in the
// JSON body. Cookies are sent with credentials:'include'; the token is also
// kept here and sent as a Bearer header so a blocked third-party cookie cannot
// log the person out. When a call gets 401 the refresh cookie is used once to
// get a new access token, then the call is retried.

import { API_BASE_URL } from '../config/featureFlags';

const TOKEN_KEY = 'apiAccessToken';

export const getApiToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch (e) {
    return '';
  }
};

export const setApiToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
};

export const apiUrl = (path) => `${API_BASE_URL}${path}`;

export class ApiError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

const parseBody = async (res) => {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (e) {
    // e.g. nginx served index.html because the API is not reachable
    return { status: 'fail', message: 'Server did not return JSON. The API may be down.' };
  }
};

const send = async (path, { method = 'GET', json, form } = {}) => {
  const headers = {};
  const token = getApiToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let body;
  if (form) {
    body = form; // browser sets the multipart boundary itself
  } else if (json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  }
  const res = await fetch(apiUrl(path), { method, headers, body, credentials: 'include' });
  return { res, data: await parseBody(res) };
};

const refreshAccessToken = async () => {
  try {
    const { res, data } = await send('/api/v1/auth/refresh-token', { method: 'POST' });
    if (res.ok && data && data.accessToken) {
      setApiToken(data.accessToken);
      return true;
    }
  } catch (e) {}
  return false;
};

const errorText = (data, status) => {
  if (data && Array.isArray(data.errors) && data.errors.length) {
    return data.errors
      .map((e) => (e.field ? `${e.field}: ${e.message}` : e.message))
      .join('; ');
  }
  return (data && (data.message || data.error)) || `API responded ${status}`;
};

export async function apiFetch(path, options = {}) {
  let { res, data } = await send(path, options);
  const isAuthCall = path.startsWith('/api/v1/auth/');
  if (res.status === 401 && !isAuthCall && (await refreshAccessToken())) {
    ({ res, data } = await send(path, options));
  }
  if (!res.ok) throw new ApiError(errorText(data, res.status), res.status, data);
  return data;
}
