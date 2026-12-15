const USERS_KEY = 'lapstore_users';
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
export const getSession = () => read(SESSION_KEY, null);

export const isGmailAddress = (email) => /^[^\s@]+@gmail\.com$/i.test(email.trim());

export const isStrongPassword = (password) =>
  password.length >= 8 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

export async function registerUser(account) {
  const { user } = await registerAccount(account);
  const session = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export async function loginUser(account) {
  const { user } = await loginAccount(account);
  const session = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export const logoutUser = () => localStorage.removeItem(SESSION_KEY);
const ORDERS_KEY = 'lapstore_orders';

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
  const { user } = await updateAccountName(phone, name);
  const session = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

// Change the password, after checking the current one.
export const changePassword = (phone, current, next) =>
  updateAccountPassword(phone, current, next);
import {
  registerAccount,
  loginAccount,
  updateAccountName,
  updateAccountPassword,
  createOrder,
  fetchOrders,
} from './api';
