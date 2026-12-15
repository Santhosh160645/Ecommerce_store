require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

app.get('/api/health', async (req, res) => {
  const { error } = await supabase.from('laptops').select('id').limit(1);
  if (error) {
    return res.status(503).json({
      status: 'error',
      message: 'Supabase is connected but the database schema is missing.',
    });
  }
  res.json({ status: 'ok', message: 'LapStore API and Supabase are running' });
});

app.get('/api/laptops', async (req, res) => {
  const { data, error } = await supabase
    .from('laptops')
    .select('id, brand, name, price, old_price, processor, ram, storage, screen, rating, use_type, image')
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
      processor: laptop.processor,
      ram: laptop.ram,
      storage: laptop.storage,
      screen: laptop.screen,
      rating: laptop.rating,
      use: laptop.use_type,
      image: laptop.image,
    })),
  });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, phone, email, password } = req.body;
  if (!name || !phone || !email || !password) {
    return res.status(400).json({ error: 'Name, phone, email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const { data, error } = await supabase
    .from('users')
    .insert({ name: name.trim(), phone, email: normalizedEmail, password })
    .select('name, phone, email')
    .single();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Phone or Gmail address is already registered.' });
    }
    return res.status(500).json({ error: 'Unable to register this account.' });
  }

  res.status(201).json({ user: data });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const { data, error } = await supabase
    .from('users')
    .select('name, phone, email, password')
    .eq('email', String(email || '').trim().toLowerCase())
    .maybeSingle();

  if (error || !data || data.password !== password) {
    return res.status(401).json({ error: 'Gmail address or password is incorrect.' });
  }

  res.json({ user: { name: data.name, phone: data.phone, email: data.email } });
});

app.patch('/api/users/:phone/name', async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name.length < 2) {
    return res.status(400).json({ error: 'Name must contain at least two characters.' });
  }

  const { data, error } = await supabase
    .from('users')
    .update({ name })
    .eq('phone', req.params.phone)
    .select('name, phone, email')
    .maybeSingle();

  if (error || !data) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json({ user: data });
});

app.patch('/api/users/:phone/password', async (req, res) => {
  const { current, next } = req.body;
  const { data, error } = await supabase
    .from('users')
    .select('password')
    .eq('phone', req.params.phone)
    .maybeSingle();

  if (error || !data || data.password !== current) {
    return res.status(401).json({ error: 'Your current password is wrong.' });
  }

  const { error: updateError } = await supabase
    .from('users')
    .update({ password: next })
    .eq('phone', req.params.phone);

  if (updateError) {
    return res.status(500).json({ error: 'Unable to update the password.' });
  }
  res.json({ message: 'Password updated.' });
});

app.post('/api/orders', async (req, res) => {
  const { phone, items } = req.body;
  if (!phone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Phone and cart items are required.' });
  }

  const id = 'LS' + Date.now().toString().slice(-8);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const { error: orderError } = await supabase.from('orders').insert({
    id,
    phone,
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

  res.status(201).json({ order: { id, phone, total, status: 'Placed', items } });
});

app.get('/api/orders/:phone', async (req, res) => {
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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`LapStore API running on http://localhost:${PORT}`);
});
