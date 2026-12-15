const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export async function fetchLiveLaptops() {
  const data = await apiRequest('/api/laptops');
  return data.products;
}

export const registerAccount = (account) =>
  apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify(account) });

export const loginAccount = (account) =>
  apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(account) });

export const updateAccountName = (phone, name) =>
  apiRequest(`/api/users/${phone}/name`, {
    method: 'PATCH',
    body: JSON.stringify({ name }),
  });

export const updateAccountPassword = (phone, current, next) =>
  apiRequest(`/api/users/${phone}/password`, {
    method: 'PATCH',
    body: JSON.stringify({ current, next }),
  });

export const createOrder = (phone, items) =>
  apiRequest('/api/orders', {
    method: 'POST',
    body: JSON.stringify({ phone, items }),
  });

export const fetchOrders = (phone) => apiRequest(`/api/orders/${phone}`);
