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
    processor: product.processor || '',
    price,
    oldPrice,
    discountPercentage: Math.round(discountPercentage),
    rating: Number(product.rating || 0),
    stock: Number(product.stock ?? 0),
    availabilityStatus:
      product.availabilityStatus || (Number(product.stock ?? 0) > 0 ? 'In Stock' : 'Out of Stock'),
    sku: product.sku || '',
    weight: product.weight != null ? String(product.weight) : '',
    dimensions: product.dimensions || null,
    tags: Array.isArray(product.tags) ? product.tags : [],
    reviews: Array.isArray(product.reviews) ? product.reviews : [],
    image: product.thumbnail || images[0] || '',
    imageUrl: product.thumbnail || images[0] || '',
    images,
    warrantyInformation: product.warrantyInformation || product.warranty || '',
    shippingInformation: product.shippingInformation || '',
    returnPolicy: product.returnPolicy || '',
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

export const requestPasswordReset = (email) =>
  apiRequest('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });

export const resetPasswordWithToken = (accessToken, password) =>
  apiRequest('/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ accessToken, password }),
  });

// Seller APIs
export const registerSellerAccount = (account) =>
  apiRequest('/api/auth/seller-register', { method: 'POST', body: JSON.stringify(account) });

export const loginSellerAccount = (account) =>
  apiRequest('/api/auth/seller-login', { method: 'POST', body: JSON.stringify(account) });

export const fetchSellerProfile = () => apiRequest('/api/seller/profile');

export const updateSellerProfile = (profile) =>
  apiRequest('/api/seller/profile', {
    method: 'PATCH',
    body: JSON.stringify(profile),
  });

export const fetchSellerDashboardStats = () => apiRequest('/api/seller/dashboard');

export const fetchSellerAnalytics = () => apiRequest('/api/seller/analytics');

export const fetchSellerOrders = () => apiRequest('/api/seller/orders');

export const fetchSellerNotifications = () => apiRequest('/api/seller/notifications');

// Seller: Products
export const fetchSellerProducts = (page = 1, limit = 20, status = '', search = '') =>
  apiRequest(`/api/seller/products?page=${page}&limit=${limit}${status ? `&status=${status}` : ''}${search ? `&search=${encodeURIComponent(search)}` : ''}`);

export const fetchSellerProduct = (id) => apiRequest(`/api/seller/products/${id}`);

export const createSellerProduct = (laptop) =>
  apiRequest('/api/seller/products', { method: 'POST', body: JSON.stringify(laptop) });

export const updateSellerProduct = (id, laptop) =>
  apiRequest(`/api/seller/products/${id}`, { method: 'PATCH', body: JSON.stringify(laptop) });

export const deleteSellerProduct = (id) =>
  apiRequest(`/api/seller/products/${id}`, { method: 'DELETE' });

export const uploadSellerImage = (dataUrl) =>
  apiRequest('/api/seller/upload', { method: 'POST', body: JSON.stringify({ dataUrl }) });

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

export const createOrder = (phone, items, addressId) =>
  apiRequest('/api/orders', {
    method: 'POST',
    body: JSON.stringify({ phone, items, addressId }),
  });

export const fetchOrders = (phone) => apiRequest(`/api/orders/${phone}`);

export const fetchWishlist = () => apiRequest('/api/wishlist');

export const addToWishlist = (laptopId) =>
  apiRequest(`/api/wishlist/${encodeURIComponent(laptopId)}`, { method: 'POST' });

export const removeFromWishlist = (laptopId) =>
  apiRequest(`/api/wishlist/${encodeURIComponent(laptopId)}`, { method: 'DELETE' });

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

export const validateCoupon = (code) =>
  apiRequest(`/api/coupons/validate/${encodeURIComponent(code)}`);

export const fetchAdminSettings = () => apiRequest('/api/admin/settings');
export const updateAdminSettings = (settings) =>
  apiRequest('/api/admin/settings', { method: 'PATCH', body: JSON.stringify({ settings }) });

export const uploadImage = (dataUrl) =>
  apiRequest('/api/admin/upload', { method: 'POST', body: JSON.stringify({ dataUrl }) });

export const fetchAdminBrands = () => apiRequest('/api/admin/brands');
export const createBrand = (brand) =>
  apiRequest('/api/admin/brands', { method: 'POST', body: JSON.stringify(brand) });
export const updateBrand = (id, brand) =>
  apiRequest(`/api/admin/brands/${id}`, { method: 'PATCH', body: JSON.stringify(brand) });
export const deleteBrand = (id) =>
  apiRequest(`/api/admin/brands/${id}`, { method: 'DELETE' });

export const fetchAdminReviews = (status = 'all') =>
  apiRequest(`/api/admin/reviews${status && status !== 'all' ? `?status=${status}` : ''}`);
export const moderateReview = (id, status) =>
  apiRequest(`/api/admin/reviews/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
export const deleteReview = (id) =>
  apiRequest(`/api/admin/reviews/${id}`, { method: 'DELETE' });
export const submitReview = ({ laptopId, rating, comment, variant, imageUrl }) =>
  apiRequest('/api/reviews', {
    method: 'POST',
    body: JSON.stringify({ laptopId, rating, comment, variant, imageUrl }),
  });
export const fetchProductReviews = (laptopId) =>
  apiRequest(`/api/reviews/${laptopId}`);

export const fetchAdminInventory = () => apiRequest('/api/admin/inventory');
export const updateInventory = (id, payload) =>
  apiRequest(`/api/admin/inventory/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });

// Customer: addresses
export const fetchAddresses = () => apiRequest('/api/addresses');
export const createAddress = (address) =>
  apiRequest('/api/addresses', { method: 'POST', body: JSON.stringify(address) });
export const updateAddress = (id, address) =>
  apiRequest(`/api/addresses/${id}`, { method: 'PATCH', body: JSON.stringify(address) });
export const deleteAddress = (id) =>
  apiRequest(`/api/addresses/${id}`, { method: 'DELETE' });

// Customer: order tracking
function getPhone() {
  try {
    return JSON.parse(localStorage.getItem('lapstore_session'))?.phone || '';
  } catch {
    return '';
  }
}

export const fetchOrderTracking = (orderId) =>
  apiRequest(`/api/orders/${getPhone()}/tracking/${orderId}`);
