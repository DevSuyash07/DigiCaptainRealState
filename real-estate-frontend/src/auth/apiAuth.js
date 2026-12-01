// Email + password sign-in against the real backend (/api/v1/auth/*).
// Accounts live in the MySQL database, so they work on every device.

import { apiFetch, setApiToken } from '../api/client';

const toUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone || '',
  role: u.role || 'USER',
  source: 'api'
});

export const apiSignIn = async (email, password) => {
  const data = await apiFetch('/api/v1/auth/login', {
    method: 'POST',
    json: { emailOrPhone: String(email || '').trim(), password }
  });
  if (data.accessToken) setApiToken(data.accessToken);
  return toUser(data.data.user);
};

export const apiRegister = async ({ email, password, name, phone, role }) => {
  const payload = {
    name: String(name || '').trim(),
    email: String(email || '').trim(),
    password
  };
  if (phone) payload.phone = String(phone).trim();
  // The backend only accepts these roles from the public form; ADMIN is set in the database.
  if (['OWNER', 'AGENT', 'BUILDER'].includes(role)) payload.role = role;
  const data = await apiFetch('/api/v1/auth/register', { method: 'POST', json: payload });
  if (data.accessToken) setApiToken(data.accessToken);
  return toUser(data.data.user);
};

export const apiSignOut = async () => {
  try {
    await apiFetch('/api/v1/auth/logout', { method: 'POST' });
  } catch (e) {}
  setApiToken('');
};

export const apiForgotPassword = (email) =>
  apiFetch('/api/v1/auth/forgot-password', {
    method: 'POST',
    json: { email: String(email || '').trim() }
  });
