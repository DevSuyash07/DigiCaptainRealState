// The site's provisioned admin sign-in.
//
// Kyun ye file hai: admin view ka gate `VITE_ADMIN_EMAILS` tha, aur is
// deployment par wo env var set hi nahi hai — matlab koi bhi email admin nahi
// thi, aur /dashboard ka platform-wide view kholne ka koi rasta hi nahi tha.
// Yahan ek asli admin credential define hai, jo kisi bhi browser me, bina
// register kiye, seedha Sign In se chalta hai.
//
// Ye koi demo/mock login nahi hai: galat password par asli error aata hai, aur
// ye account koi listing, owner ya count nahi banata — admin table ab bhi sirf
// /api/v1/properties se aata hai.
//
// This browser-only admin is OFF unless VITE_ADMIN_PASSWORD is set at build time.
// No password is stored in the source any more. With the real backend
// (VITE_API_BASE_URL set) admins sign in like everyone else and the ADMIN role
// comes from the database.

import { BUILTIN_ADMIN_EMAIL } from '../config/featureFlags';

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {};

const configuredPassword = String(env.VITE_ADMIN_PASSWORD || '').trim();

export const ADMIN_EMAIL = BUILTIN_ADMIN_EMAIL;
export const ADMIN_PASSWORD = configuredPassword;

// UI ko sach batane ke liye: default password abhi tak badla nahi gaya.
export const USING_DEFAULT_ADMIN_PASSWORD = false;

const normEmail = (email) => String(email || '').trim().toLowerCase();

export const isAdminSignInEmail = (email) => normEmail(email) === ADMIN_EMAIL;

// Returns the admin user object when the credential matches, null when the
// email is not the admin one (so the caller falls through to the normal
// engine), and throws when the email IS the admin one but the password is not.
export const signInAdminAccount = (email, password) => {
  if (!ADMIN_PASSWORD || !isAdminSignInEmail(email)) return null;

  const pass = String(password == null ? '' : password);
  if (pass !== ADMIN_PASSWORD) {
    throw new Error(
      'Wrong password for the admin account.'
    );
  }

  return {
    id: 'admin-builtin',
    email: ADMIN_EMAIL,
    name: 'Site Admin',
    role: 'ADMIN'
  };
};
