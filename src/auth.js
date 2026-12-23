import {
  registerAccount,
  loginAccount,
  registerSellerAccount,
  loginSellerAccount,
  fetchSellerProfile,
  updateSellerProfile,
  updateAccountName,
  updateAccountPassword,
  createOrder,
  fetchOrders,
} from './api';

const SESSION_KEY = 'lapstore_session';

// Safely read JSON from the browser's storage.
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

// Who is logged in right now (or null).
export function getSession() {
  const session = read(SESSION_KEY, null);
  if (!session || typeof session !== 'object' || !session.name || !session.phone) {
    return null;
  }
  return session;
}

// Whether the logged-in user is a seller.
export function isSeller(session = getSession()) {
  return Boolean(session && session.role === 'seller');
}

// Whether the logged-in user is an admin.
export function isAdmin(session = getSession()) {
  return Boolean(session && (session.is_admin || session.role === 'admin'));
}

export const isGmailAddress = (email) => /^[^\s@]+@gmail\.com$/i.test(email.trim());

export const isStrongPassword = (password) =>
  password.length >= 8 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

export async function registerUser(account) {
  const { user, token } = await registerAccount(account);
  const session = { ...user, token };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function loginUser(account) {
  const { user, token } = await loginAccount(account);
  const session = { ...user, token };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function registerSeller(account) {
  const { user, token } = await registerSellerAccount(account);
  const session = { ...user, token };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function loginSeller(account) {
  const { user, token } = await loginSellerAccount(account);
  const session = { ...user, token };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export const logoutUser = () => localStorage.removeItem(SESSION_KEY);
// All orders of one user, newest first.
export const getOrders = async (phone) => {
  const data = await fetchOrders(phone);
  return data.orders;
};

// Save a new order made from the cart items.
export async function placeOrder(phone, items) {
  const data = await createOrder(phone, items);
  return data.order;
}

// Change the user's name (also updates the logged-in session).
export async function updateName(phone, name) {
  const { user, token } = await updateAccountName(phone, name);
  const session = { ...user, token };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

// Change the password, after checking the current one.
export const changePassword = (phone, current, next) =>
  updateAccountPassword(phone, current, next);

// Fetch the authenticated seller's profile.
export const getSellerProfile = () => fetchSellerProfile();

// Update the authenticated seller's profile.
export const saveSellerProfile = (profile) => updateSellerProfile(profile);
