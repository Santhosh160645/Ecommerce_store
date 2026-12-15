require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

const laptops = [
  {
    id: 'live-80',
    brand: 'Huawei',
    name: 'Huawei Matebook X Pro',
    price: 116199,
    oldPrice: 128227,
    processor: 'Slim, stylish laptop with a high-resolution touchscreen.',
    ram: '75 in stock',
    storage: 'No warranty',
    screen: 'Ships overnight',
    rating: 4.98,
    use: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/thumbnail.webp',
  },
  {
    id: 'live-79',
    brand: 'Asus',
    name: 'Asus Zenbook Pro Dual Screen Laptop',
    price: 149399,
    oldPrice: 168129,
    processor: 'High-performance dual-screen laptop for creative professionals.',
    ram: '45 in stock',
    storage: '3 year warranty',
    screen: 'Ships in 1 month',
    rating: 3.95,
    use: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/thumbnail.webp',
  },
  {
    id: 'live-78',
    brand: 'Apple',
    name: 'Apple MacBook Pro 14 Inch Space Grey',
    price: 165999,
    oldPrice: 174167,
    processor: 'Powerful Apple M1 Pro chip with a stunning Retina display.',
    ram: '24 in stock',
    storage: '3 year warranty',
    screen: 'Ships in 2 weeks',
    rating: 3.65,
    use: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp',
  },
  {
    id: 'live-81',
    brand: 'Lenovo',
    name: 'Lenovo Yoga 920',
    price: 91299,
    oldPrice: 97698,
    processor: '2-in-1 convertible laptop with a flexible hinge.',
    ram: '40 in stock',
    storage: '6 months warranty',
    screen: 'Ships in 2 weeks',
    rating: 2.86,
    use: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/thumbnail.webp',
  },
  {
    id: 'live-82',
    brand: 'Dell',
    name: 'New DELL XPS 13 9300 Laptop',
    price: 124499,
    oldPrice: 141300,
    processor: 'Compact laptop with a borderless InfinityEdge display.',
    ram: '74 in stock',
    storage: '2 year warranty',
    screen: 'Ships in 2 weeks',
    rating: 2.67,
    use: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/thumbnail.webp',
  },
];

const users = [];
const orders = [];

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'LapStore API is running',
    database: 'pending Supabase connection',
  });
});

app.get('/api/laptops', (req, res) => {
  res.json({ products: laptops });
});

app.post('/api/auth/register', (req, res) => {
  const { name, phone, email, password } = req.body;
  if (!name || !phone || !email || !password) {
    return res.status(400).json({ error: 'Name, phone, email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((user) => user.phone === phone || user.email === normalizedEmail)) {
    return res.status(409).json({ error: 'Phone or Gmail address is already registered.' });
  }

  const user = { name: name.trim(), phone, email: normalizedEmail, password };
  users.push(user);
  res.status(201).json({ user: { name: user.name, phone: user.phone, email: user.email } });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((entry) => entry.email === String(email || '').trim().toLowerCase());
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Gmail address or password is incorrect.' });
  }
  res.json({ user: { name: user.name, phone: user.phone, email: user.email } });
});

app.patch('/api/users/:phone/name', (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name.length < 2) {
    return res.status(400).json({ error: 'Name must contain at least two characters.' });
  }
  const user = users.find((entry) => entry.phone === req.params.phone);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  user.name = name;
  res.json({ user: { name: user.name, phone: user.phone, email: user.email } });
});

app.patch('/api/users/:phone/password', (req, res) => {
  const { current, next } = req.body;
  const user = users.find((entry) => entry.phone === req.params.phone);
  if (!user || user.password !== current) {
    return res.status(401).json({ error: 'Your current password is wrong.' });
  }
  user.password = next;
  res.json({ message: 'Password updated.' });
});

app.post('/api/orders', (req, res) => {
  const { phone, items } = req.body;
  if (!phone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Phone and cart items are required.' });
  }

  const id = 'LS' + Date.now().toString().slice(-8);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    id,
    phone,
    date: new Date().toISOString(),
    total,
    status: 'Placed',
    items,
  };
  orders.push(order);
  res.status(201).json({ order });
});

app.get('/api/orders/:phone', (req, res) => {
  const userOrders = orders
    .filter((order) => order.phone === req.params.phone)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json({ orders: userOrders });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`LapStore API running on http://localhost:${PORT}`));