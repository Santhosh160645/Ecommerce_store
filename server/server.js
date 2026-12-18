require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '10kb' }));

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Origin is not allowed by CORS.'));
  },
}));

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

const isGmailAddress = (email) =>
  /^[^\s@]+@gmail\.com$/i.test(String(email || '').trim());

const isStrongPassword = (password) =>
  typeof password === 'string' &&
  password.length >= 8 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /\d/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

const isPhone = (phone) => /^[6-9]\d{9}$/.test(String(phone || ''));

const validateLaptop = (laptop) => {
  const required = ['brand', 'name', 'processor', 'ram', 'storage', 'screen', 'use', 'image'];
  return (
    required.every((field) => String(laptop[field] || '').trim()) &&
    Number.isFinite(Number(laptop.price)) &&
    Number(laptop.price) > 0 &&
    Number.isFinite(Number(laptop.oldPrice)) &&
    Number(laptop.oldPrice) >= Number(laptop.price) &&
    Number.isFinite(Number(laptop.rating)) &&
    Number(laptop.rating) >= 0 &&
    Number(laptop.rating) <= 5
  );
};

const authenticate = (req, res, next) => {
  const authorization = req.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication is required.' });
  }

  try {
    req.user = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Authentication token is invalid or expired.' });
  }
};

const requireAdmin = async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('is_admin')
      .eq('phone', req.user.phone)
      .maybeSingle();

    if (error || !data?.is_admin) {
      return res.status(403).json({ error: 'Administrator access is required.' });
    }
    next();
  } catch {
    res.status(500).json({ error: 'Unable to verify administrator access.' });
  }
};

const requirePhoneOwner = (req, res, next) => {
  if (req.user.phone !== req.params.phone) {
    return res.status(403).json({ error: 'You cannot access another user account.' });
  }
  next();
};

const createToken = (user) =>
  jwt.sign(
    {
      phone: user.phone,
      email: user.email,
      is_admin: Boolean(user.is_admin),
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );

const publicUser = (user) => ({
  name: user.name,
  phone: user.phone,
  email: user.email,
  is_admin: Boolean(user.is_admin),
});

app.get('/api/health', async (req, res) => {
  const { error } = await supabase.from('laptops').select('id').limit(1);
  if (error) {
    return res.status(503).json({
      status: 'error',
      message: 'Supabase database is unavailable.',
    });
  }
  res.json({ status: 'ok', message: 'ShopHub API and Supabase are running' });
});

app.get('/api/laptops', async (req, res) => {
  const { data, error } = await supabase
    .from('laptops')
    .select('id, brand, name, price, old_price, description, processor, ram, storage, screen, graphics, battery, os, weight, image_url, rating, stock, purchase_count, use_type, image, discount_percentage, coupon, shipping_information, return_policy, warranty_information, sku, availability_status, dimensions, variants, bank_offers, material, recommended_uses, shape, care_instructions, included_components, about_bullets')
    .order('rating', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load laptops from Supabase.' });
  }

  res.json({
    products: data.map((laptop) => ({
      id: laptop.id,
      brand: laptop.brand,
      name: laptop.name,
      price: laptop.price,
      oldPrice: laptop.old_price,
      description: laptop.description,
      processor: laptop.processor,
      ram: laptop.ram,
      storage: laptop.storage,
      screen: laptop.screen,
      graphics: laptop.graphics,
      battery: laptop.battery,
      os: laptop.os,
      weight: laptop.weight,
      imageUrl: laptop.image_url,
      rating: laptop.rating,
      stock: laptop.stock,
      purchaseCount: laptop.purchase_count,
      category: laptop.use_type,
      use: laptop.use_type,
      image: laptop.image,
      discountPercentage: laptop.discount_percentage,
      coupon: laptop.coupon,
      shippingInformation: laptop.shipping_information,
      returnPolicy: laptop.return_policy,
      warrantyInformation: laptop.warranty_information,
      sku: laptop.sku,
      availabilityStatus: laptop.availability_status,
      dimensions: laptop.dimensions,
      variants: laptop.variants || [],
      bankOffers: laptop.bank_offers || [],
      material: laptop.material,
      recommendedUses: laptop.recommended_uses,
      shape: laptop.shape,
      careInstructions: laptop.care_instructions,
      includedComponents: laptop.included_components,
      aboutBullets: laptop.about_bullets || [],
    })),
  });
});

app.get('/api/laptops/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('laptops')
    .select('id, brand, name, price, old_price, description, processor, ram, storage, screen, graphics, battery, os, weight, image_url, rating, stock, purchase_count, use_type, image, discount_percentage, coupon, shipping_information, return_policy, warranty_information, sku, availability_status, dimensions, variants, bank_offers, material, recommended_uses, shape, care_instructions, included_components, about_bullets')
    .eq('id', req.params.id)
    .maybeSingle();

  if (error) {
    return res.status(500).json({ error: 'Unable to load the laptop.' });
  }
  if (!data) {
    return res.status(404).json({ error: 'Laptop not found.' });
  }

  const { data: images, error: imagesError } = await supabase
    .from('laptop_images')
    .select('image_url')
    .eq('laptop_id', req.params.id);

  let imageList = data.image_url ? [data.image_url] : [];
  if (!imagesError && Array.isArray(images)) {
    imageList = [...new Set([...imageList, ...images.map((i) => i.image_url)])];
  }

  res.json({
    laptop: {
      id: data.id,
      brand: data.brand,
      name: data.name,
      price: data.price,
      oldPrice: data.old_price,
      description: data.description,
      processor: data.processor,
      ram: data.ram,
      storage: data.storage,
      screen: data.screen,
      graphics: data.graphics,
      battery: data.battery,
      os: data.os,
      weight: data.weight,
      imageUrl: data.image_url,
      images: imageList,
      rating: data.rating,
      stock: data.stock,
      purchaseCount: data.purchase_count,
      use: data.use_type,
      image: data.image,
      discountPercentage: data.discount_percentage,
      coupon: data.coupon,
      shippingInformation: data.shipping_information,
      returnPolicy: data.return_policy,
      warrantyInformation: data.warranty_information,
      sku: data.sku,
      availabilityStatus: data.availability_status,
      dimensions: data.dimensions,
      variants: data.variants || [],
      bankOffers: data.bank_offers || [],
      material: data.material,
      recommendedUses: data.recommended_uses,
      shape: data.shape,
      careInstructions: data.care_instructions,
      includedComponents: data.included_components,
      aboutBullets: data.about_bullets || [],
    },
  });
});

app.post('/api/laptops', authenticate, requireAdmin, async (req, res) => {
  const laptop = req.body;
  if (!validateLaptop(laptop)) {
    return res.status(400).json({ error: 'Laptop fields are invalid.' });
  }
  const id = String(laptop.id || `lap-${Date.now()}`).trim();
  const { data, error } = await supabase
    .from('laptops')
    .insert({
      id,
      brand: laptop.brand,
      name: laptop.name,
      price: laptop.price,
      old_price: laptop.oldPrice,
      processor: laptop.processor,
      ram: laptop.ram,
      storage: laptop.storage,
      screen: laptop.screen,
      rating: laptop.rating,
      use_type: laptop.use,
      image: laptop.image,
    })
    .select('id')
    .single();

  if (error) {
    return res.status(400).json({ error: 'Unable to create the laptop.' });
  }
  res.status(201).json({ laptop: data });
});

app.patch('/api/laptops/:id', authenticate, requireAdmin, async (req, res) => {
  const laptop = req.body;
  if (!validateLaptop(laptop)) {
    return res.status(400).json({ error: 'Laptop fields are invalid.' });
  }
  const updates = {
    brand: laptop.brand,
    name: laptop.name,
    price: laptop.price,
    old_price: laptop.oldPrice,
    processor: laptop.processor,
    ram: laptop.ram,
    storage: laptop.storage,
    screen: laptop.screen,
    rating: laptop.rating,
    use_type: laptop.use,
    image: laptop.image,
  };
  const { data, error } = await supabase
    .from('laptops')
    .update(updates)
    .eq('id', req.params.id)
    .select('id')
    .maybeSingle();

  if (error) {
    return res.status(400).json({ error: 'Unable to update the laptop.' });
  }
  if (!data) {
    return res.status(404).json({ error: 'Laptop not found.' });
  }
  res.json({ laptop: data });
});

app.delete('/api/laptops/:id', authenticate, requireAdmin, async (req, res) => {
  const { error } = await supabase
    .from('laptops')
    .delete()
    .eq('id', req.params.id);

  if (error) {
    return res.status(400).json({ error: 'Unable to delete the laptop.' });
  }
  res.status(204).send();
});

app.post('/api/auth/register', authLimiter, async (req, res) => {
  const { name, phone, email, password } = req.body;
  if (
    !name ||
    !isPhone(phone) ||
    !isGmailAddress(email) ||
    !isStrongPassword(password)
  ) {
    return res.status(400).json({
      error: 'Provide a valid name, phone, Gmail address and strong password.',
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(password, 12);
  const isAdmin = normalizedEmail === String(process.env.ADMIN_EMAIL || '').toLowerCase();
  const { data, error } = await supabase
    .from('users')
    .insert({
      name: name.trim(),
      phone,
      email: normalizedEmail,
      password_hash: passwordHash,
      is_admin: isAdmin,
    })
    .select('name, phone, email, is_admin')
    .single();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Phone or Gmail address is already registered.' });
    }
    return res.status(500).json({ error: 'Unable to register this account.' });
  }

  res.status(201).json({
    user: publicUser(data),
    token: createToken(data),
  });
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const { email, password } = req.body;
  if (!isGmailAddress(email) || typeof password !== 'string') {
    return res.status(400).json({ error: 'A valid Gmail address and password are required.' });
  }

  const { data, error } = await supabase
    .from('users')
    .select('name, phone, email, password_hash, is_admin')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();

  if (error || !data || !(await bcrypt.compare(password, data.password_hash))) {
    return res.status(401).json({ error: 'Gmail address or password is incorrect.' });
  }

  res.json({
    user: publicUser(data),
    token: createToken(data),
  });
});

app.patch('/api/users/:phone/name', authenticate, requirePhoneOwner, async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name.length < 2) {
    return res.status(400).json({ error: 'Name must contain at least two characters.' });
  }

  const { data, error } = await supabase
    .from('users')
    .update({ name })
    .eq('phone', req.params.phone)
    .select('name, phone, email, is_admin')
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({ user: publicUser(data), token: createToken(data) });
});

app.patch('/api/users/:phone/password', authenticate, requirePhoneOwner, async (req, res) => {
  const { current, next } = req.body;
  if (!isStrongPassword(next)) {
    return res.status(400).json({ error: 'The new password is not strong enough.' });
  }

  const { data, error } = await supabase
    .from('users')
    .select('password_hash')
    .eq('phone', req.params.phone)
    .maybeSingle();

  if (error || !data || !(await bcrypt.compare(current, data.password_hash))) {
    return res.status(401).json({ error: 'Your current password is wrong.' });
  }

  const passwordHash = await bcrypt.hash(next, 12);
  const { error: updateError } = await supabase
    .from('users')
    .update({ password_hash: passwordHash })
    .eq('phone', req.params.phone);

  if (updateError) {
    return res.status(500).json({ error: 'Unable to update the password.' });
  }
  res.json({ message: 'Password updated.' });
});

app.post('/api/orders', authenticate, async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart items are required.' });
  }

  const id = 'LS' + Date.now().toString().slice(-8);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { error: orderError } = await supabase.from('orders').insert({
    id,
    phone: req.user.phone,
    date: new Date().toISOString(),
    total,
    status: 'Placed',
  });

  if (orderError) {
    return res.status(500).json({ error: 'Unable to place this order.' });
  }

  const orderItems = items.map((item) => ({
    order_id: id,
    laptop_id: item.id,
    brand: item.brand,
    name: item.name,
    price: item.price,
    quantity: item.quantity,
  }));
  const { error: itemsError } = await supabase.from('order_items').insert(orderItems);

  if (itemsError) {
    await supabase.from('orders').delete().eq('id', id);
    return res.status(500).json({ error: 'Unable to save the order items.' });
  }

  res.status(201).json({
    order: { id, phone: req.user.phone, total, status: 'Placed', items },
  });
});

app.get('/api/orders/:phone', authenticate, requirePhoneOwner, async (req, res) => {
  const { data: orders, error } = await supabase
    .from('orders')
    .select('id, phone, date, total, status')
    .eq('phone', req.params.phone)
    .order('date', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load orders.' });
  }

  for (const order of orders) {
    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select('laptop_id, brand, name, price, quantity')
      .eq('order_id', order.id);

    if (itemsError) {
      return res.status(500).json({ error: 'Unable to load order items.' });
    }
    order.items = items.map((item) => ({
      id: item.laptop_id,
      brand: item.brand,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));
  }

  res.json({ orders });
});

// Admin: Get all orders with pagination
app.get('/api/admin/orders', authenticate, requireAdmin, async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 20));
  const status = req.query.status;
  const offset = (page - 1) * limit;

  let query = supabase
    .from('orders')
    .select('id, phone, date, total, status', { count: 'exact' })
    .order('date', { ascending: false })
    .range(offset, offset + limit - 1);

  if (status) {
    query = query.eq('status', status);
  }

  const { data: orders, error, count } = await query;

  if (error) {
    return res.status(500).json({ error: 'Unable to load orders.' });
  }

  for (const order of orders) {
    const { data: items } = await supabase
      .from('order_items')
      .select('laptop_id, brand, name, price, quantity')
      .eq('order_id', order.id);
    order.items = items || [];
  }

  res.json({ orders, total: count, page, limit, totalPages: Math.ceil((count || 0) / limit) });
});

// Admin: Update order status
app.patch('/api/admin/orders/:id', authenticate, requireAdmin, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }

  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', req.params.id)
    .select('id, phone, date, total, status')
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Order not found.' });
  }
  res.json({ order: data });
});

// Admin: Get all users
app.get('/api/admin/users', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('users')
    .select('name, phone, email, is_admin, created_at')
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load users.' });
  }
  res.json({ users: data });
});

// Admin: Update user admin status
app.patch('/api/admin/users/:phone/role', authenticate, requireAdmin, async (req, res) => {
  const { is_admin } = req.body;
  if (typeof is_admin !== 'boolean') {
    return res.status(400).json({ error: 'is_admin must be a boolean.' });
  }

  const { data, error } = await supabase
    .from('users')
    .update({ is_admin })
    .eq('phone', req.params.phone)
    .select('name, phone, email, is_admin')
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({ user: publicUser(data) });
});

// Admin: Analytics/Stats
app.get('/api/admin/analytics', authenticate, requireAdmin, async (req, res) => {
  const { data: orders } = await supabase
    .from('orders')
    .select('id, total, status, date')
    .order('date', { ascending: false });

  const totalRevenue = orders?.reduce((sum, o) => sum + Number(o.total || 0), 0) || 0;
  const totalOrders = orders?.length || 0;
  const statusCounts = orders?.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {}) || {};

  // Top selling products
  const { data: orderItems } = await supabase
    .from('order_items')
    .select('laptop_id, brand, name, price, quantity');
  
  const productSales = {};
  orderItems?.forEach(item => {
    const key = item.laptop_id;
    if (!productSales[key]) {
      productSales[key] = { id: item.laptop_id, brand: item.brand, name: item.name, quantity: 0, revenue: 0 };
    }
    productSales[key].quantity += item.quantity;
    productSales[key].revenue += item.price * item.quantity;
  });
  const topProducts = Object.values(productSales)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  // Revenue by day (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentOrders = orders?.filter(o => new Date(o.date) >= thirtyDaysAgo) || [];
  const revenueByDay = recentOrders.reduce((acc, o) => {
    const day = o.date.split('T')[0];
    acc[day] = (acc[day] || 0) + Number(o.total || 0);
    return acc;
  }, {});

  res.json({
    totalRevenue,
    totalOrders,
    statusCounts,
    topProducts,
    revenueByDay,
  });
});

// Admin: Categories management
app.get('/api/admin/categories', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name');

  if (error) {
    return res.status(500).json({ error: 'Unable to load categories.' });
  }
  res.json({ categories: data || [] });
});

app.post('/api/admin/categories', authenticate, requireAdmin, async (req, res) => {
  const { name, slug, description } = req.body;
  if (!name || !slug) {
    return res.status(400).json({ error: 'Name and slug are required.' });
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({ name, slug, description })
    .select()
    .single();

  if (error) {
    return res.status(400).json({ error: 'Unable to create category.' });
  }
  res.status(201).json({ category: data });
});

app.patch('/api/admin/categories/:id', authenticate, requireAdmin, async (req, res) => {
  const { name, slug, description } = req.body;
  const { data, error } = await supabase
    .from('categories')
    .update({ name, slug, description })
    .eq('id', req.params.id)
    .select()
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Category not found.' });
  }
  res.json({ category: data });
});

app.delete('/api/admin/categories/:id', authenticate, requireAdmin, async (req, res) => {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', req.params.id);

  if (error) {
    return res.status(400).json({ error: 'Unable to delete category.' });
  }
  res.status(204).send();
});

// Admin: Coupons management
app.get('/api/admin/coupons', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return res.status(500).json({ error: 'Unable to load coupons.' });
  }
  res.json({ coupons: data || [] });
});

app.post('/api/admin/coupons', authenticate, requireAdmin, async (req, res) => {
  const { code, discount_percent, min_order_amount, max_discount, valid_from, valid_until, usage_limit } = req.body;
  if (!code || !discount_percent) {
    return res.status(400).json({ error: 'Code and discount percent are required.' });
  }

  const { data, error } = await supabase
    .from('coupons')
    .insert({ code: code.toUpperCase(), discount_percent, min_order_amount, max_discount, valid_from, valid_until, usage_limit })
    .select()
    .single();

  if (error) {
    return res.status(400).json({ error: 'Unable to create coupon.' });
  }
  res.status(201).json({ coupon: data });
});

app.patch('/api/admin/coupons/:code', authenticate, requireAdmin, async (req, res) => {
  const { discount_percent, min_order_amount, max_discount, valid_from, valid_until, usage_limit, is_active } = req.body;
  const { data, error } = await supabase
    .from('coupons')
    .update({ discount_percent, min_order_amount, max_discount, valid_from, valid_until, usage_limit, is_active })
    .eq('code', req.params.code.toUpperCase())
    .select()
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'Coupon not found.' });
  }
  res.json({ coupon: data });
});

app.delete('/api/admin/coupons/:code', authenticate, requireAdmin, async (req, res) => {
  const { error } = await supabase
    .from('coupons')
    .delete()
    .eq('code', req.params.code.toUpperCase());

  if (error) {
    return res.status(400).json({ error: 'Unable to delete coupon.' });
  }
  res.status(204).send();
});

// Admin: Site settings
app.get('/api/admin/settings', authenticate, requireAdmin, async (req, res) => {
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .order('key');

  if (error) {
    return res.status(500).json({ error: 'Unable to load settings.' });
  }
  res.json({ settings: data || [] });
});

app.patch('/api/admin/settings', authenticate, requireAdmin, async (req, res) => {
  const { settings } = req.body;
  if (!Array.isArray(settings)) {
    return res.status(400).json({ error: 'Settings must be an array.' });
  }

  const results = [];
  for (const setting of settings) {
    const { data, error } = await supabase
      .from('site_settings')
      .upsert({ key: setting.key, value: setting.value, type: setting.type || 'string' })
      .select()
      .single();
    if (!error && data) results.push(data);
  }
  res.json({ settings: results });
});

app.use((error, req, res, _next) => {
  if (error?.message === 'Origin is not allowed by CORS.') {
    return res.status(403).json({ error: 'Origin is not allowed.' });
  }
  res.status(500).json({ error: 'Unexpected server error.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`ShopHub API running on http://localhost:${PORT}`);
});
