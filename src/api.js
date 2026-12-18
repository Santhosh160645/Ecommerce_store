const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const DUMMYJSON_URL = 'https://dummyjson.com';
const INR_PER_DOLLAR = 83;

const getToken = () => {
  try {
    return JSON.parse(localStorage.getItem('lapstore_session'))?.token;
  } catch {
    return null;
  }
};

async function apiRequest(path, options = {}) {
  const token = getToken();
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (response.status === 204) return null;
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Unexpected response from server (${response.status}).`);
  }
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

async function dummyJsonRequest(path) {
  const response = await fetch(`${DUMMYJSON_URL}${path}`);
  if (!response.ok) {
    throw new Error(`DummyJSON API returned status ${response.status}`);
  }
  return response.json();
}

export function formatCategoryLabel(slug) {
  return String(slug || '')
    .replace(/-/g, ' ')
    .trim();
}

function normalizeDummyProduct(product) {
  const price = Math.round(Number(product.price || 0) * INR_PER_DOLLAR);
  const discountPercentage = Number(product.discountPercentage || 0);
  const oldPrice =
    discountPercentage > 0 && discountPercentage < 100
      ? Math.round(price / (1 - discountPercentage / 100))
      : price;

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.thumbnail
        ? [product.thumbnail]
        : [];

  return {
    id: String(product.id),
    brand: product.brand || formatCategoryLabel(product.category),
    name: product.title,
    title: product.title,
    category: product.category,
    use: formatCategoryLabel(product.category),
    description: product.description || '',
    processor: product.description || '',
    price,
    oldPrice,
    discountPercentage: Math.round(discountPercentage),
    rating: Number(product.rating || 0),
    stock: Number(product.stock ?? 0),
    availabilityStatus:
      product.availabilityStatus || (Number(product.stock ?? 0) > 0 ? 'In Stock' : 'Out of Stock'),
    warrantyInformation: product.warrantyInformation || 'Standard warranty',
    shippingInformation: product.shippingInformation || 'Standard delivery',
    returnPolicy: product.returnPolicy || 'Standard return policy',
    sku: product.sku || '',
    weight: product.weight != null ? `${product.weight} g` : '',
    dimensions: product.dimensions || null,
    tags: Array.isArray(product.tags) ? product.tags : [],
    reviews: Array.isArray(product.reviews) ? product.reviews : [],
    image: product.thumbnail || images[0] || '',
    imageUrl: product.thumbnail || images[0] || '',
    images,
  };
}

export async function fetchDashboardProducts({ limit = 0, skip = 0 } = {}) {
  const data = await dummyJsonRequest(`/products?limit=${limit}&skip=${skip}`);
  if (!Array.isArray(data?.products)) {
    throw new Error('DummyJSON API returned an invalid products response.');
  }
  return data.products.map(normalizeDummyProduct);
}

export async function searchDashboardProducts(query) {
  const q = encodeURIComponent(String(query || '').trim());
  const data = await dummyJsonRequest(`/products/search?q=${q}&limit=0`);
  if (!Array.isArray(data?.products)) {
    throw new Error('DummyJSON API returned an invalid search response.');
  }
  return data.products.map(normalizeDummyProduct);
}

export async function fetchProductCategories() {
  const data = await dummyJsonRequest('/products/categories');
  return Array.isArray(data) ? data : [];
}

export async function fetchProductsByCategory(categorySlug) {
  const data = await dummyJsonRequest(
    `/products/category/${encodeURIComponent(categorySlug)}?limit=0`
  );
  if (!Array.isArray(data?.products)) {
    throw new Error('DummyJSON API returned an invalid category response.');
  }
  return data.products.map(normalizeDummyProduct);
}

export async function fetchDashboardProduct(id) {
  const cleanId = String(id || '').replace(/^dummy-/, '');
  const product = await dummyJsonRequest(`/products/${encodeURIComponent(cleanId)}`);
  return normalizeDummyProduct(product);
}

export async function fetchLiveLaptops() {
  const data = await apiRequest('/api/laptops');
  return Array.isArray(data?.products) ? data.products : [];
}

export const fetchLaptop = (id) => apiRequest(`/api/laptops/${id}`);

export const createLaptop = (laptop) =>
  apiRequest('/api/laptops', {
    method: 'POST',
    body: JSON.stringify(laptop),
  });

export const updateLaptop = (id, laptop) =>
  apiRequest(`/api/laptops/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(laptop),
  });

export const deleteLaptop = (id) =>
  apiRequest(`/api/laptops/${id}`, { method: 'DELETE' });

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

export const fetchAdminOrders = (page = 1, limit = 20, status = '') =>
  apiRequest(`/api/admin/orders?page=${page}&limit=${limit}${status ? `&status=${status}` : ''}`);

export const updateOrderStatus = (orderId, status) =>
  apiRequest(`/api/admin/orders/${orderId}`, { method: 'PATCH', body: JSON.stringify({ status }) });

export const fetchAdminUsers = () => apiRequest('/api/admin/users');
export const updateUserRole = (phone, is_admin) =>
  apiRequest(`/api/admin/users/${phone}/role`, { method: 'PATCH', body: JSON.stringify({ is_admin }) });

export const fetchAdminAnalytics = () => apiRequest('/api/admin/analytics');

export const fetchAdminCategories = () => apiRequest('/api/admin/categories');
export const createCategory = (category) =>
  apiRequest('/api/admin/categories', { method: 'POST', body: JSON.stringify(category) });
export const updateCategory = (id, category) =>
  apiRequest(`/api/admin/categories/${id}`, { method: 'PATCH', body: JSON.stringify(category) });
export const deleteCategory = (id) =>
  apiRequest(`/api/admin/categories/${id}`, { method: 'DELETE' });

export const fetchAdminCoupons = () => apiRequest('/api/admin/coupons');
export const createCoupon = (coupon) =>
  apiRequest('/api/admin/coupons', { method: 'POST', body: JSON.stringify(coupon) });
export const updateCoupon = (code, coupon) =>
  apiRequest(`/api/admin/coupons/${code}`, { method: 'PATCH', body: JSON.stringify(coupon) });
export const deleteCoupon = (code) =>
  apiRequest(`/api/admin/coupons/${code}`, { method: 'DELETE' });

export const fetchAdminSettings = () => apiRequest('/api/admin/settings');
export const updateAdminSettings = (settings) =>
  apiRequest('/api/admin/settings', { method: 'PATCH', body: JSON.stringify({ settings }) });
