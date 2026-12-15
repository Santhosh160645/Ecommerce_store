require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initializeDatabase } = require('./db');

const app = express();

app.use(cors());
app.use(express.json());

let db;

app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok', message: 'LapStore API and MySQL are running' });
  } catch (error) {
    res.status(503).json({ status: 'error', message: 'MySQL is unavailable' });
  }
});

app.get('/api/laptops', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT external_id AS id, brand, name, price, old_price AS oldPrice, processor, ram, storage, screen, rating, use_type AS `use`, image FROM laptops ORDER BY rating DESC'
    );
    res.json({ products: rows });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load laptops from MySQL' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, phone, email, password } = req.body;
  if (!name || !phone || !email || !password) {
    return res.status(400).json({ error: 'Name, phone, email and password are required.' });
  }

  try {
    await db.query(
      'INSERT INTO users (name, phone, email, password) VALUES (?, ?, ?, ?)',
      [name.trim(), phone, email.trim().toLowerCase(), password]
    );
    res.status(201).json({ user: { name: name.trim(), phone, email: email.trim().toLowerCase() } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Phone or Gmail address is already registered.' });
    }
    res.status(500).json({ error: 'Unable to register this account.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const [rows] = await db.query(
      'SELECT name, phone, email, password FROM users WHERE email = ?',
      [String(email || '').trim().toLowerCase()]
    );
    const user = rows[0];
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Gmail address or password is incorrect.' });
    }
    res.json({ user: { name: user.name, phone: user.phone, email: user.email } });
  } catch (error) {
    res.status(500).json({ error: 'Unable to log in.' });
  }
});

app.patch('/api/users/:phone/name', async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name.length < 2) {
    return res.status(400).json({ error: 'Name must contain at least two characters.' });
  }
  try {
    const [result] = await db.query(
      'UPDATE users SET name = ? WHERE phone = ?',
      [name, req.params.phone]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    const [rows] = await db.query(
      'SELECT name, phone, email FROM users WHERE phone = ?',
      [req.params.phone]
    );
    res.json({ user: rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Unable to update the name.' });
  }
});

app.patch('/api/users/:phone/password', async (req, res) => {
  const { current, next } = req.body;
  try {
    const [rows] = await db.query(
      'SELECT password FROM users WHERE phone = ?',
      [req.params.phone]
    );
    if (!rows[0] || rows[0].password !== current) {
      return res.status(401).json({ error: 'Your current password is wrong.' });
    }
    await db.query(
      'UPDATE users SET password = ? WHERE phone = ?',
      [next, req.params.phone]
    );
    res.json({ message: 'Password updated.' });
  } catch (error) {
    res.status(500).json({ error: 'Unable to update the password.' });
  }
});

app.post('/api/orders', async (req, res) => {
  const { phone, items } = req.body;
  if (!phone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Phone and cart items are required.' });
  }

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const id = 'LS' + Date.now().toString().slice(-8);
    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    await connection.query(
      'INSERT INTO orders (id, phone, date, total, status) VALUES (?, ?, NOW(), ?, ?)',
      [id, phone, total, 'Placed']
    );
    for (const item of items) {
      await connection.query(
        'INSERT INTO order_items (order_id, laptop_id, brand, name, price, quantity) VALUES (?, ?, ?, ?, ?, ?)',
        [id, item.id, item.brand, item.name, item.price, item.quantity]
      );
    }
    await connection.commit();
    res.status(201).json({ order: { id, phone, total, status: 'Placed', items } });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ error: 'Unable to place this order.' });
  } finally {
    connection.release();
  }
});

app.get('/api/orders/:phone', async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT id, phone, date, total, status FROM orders WHERE phone = ? ORDER BY date DESC',
      [req.params.phone]
    );
    for (const order of orders) {
      const [items] = await db.query(
        'SELECT laptop_id AS id, brand, name, price, quantity FROM order_items WHERE order_id = ?',
        [order.id]
      );
      order.items = items;
    }
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ error: 'Unable to load orders.' });
  }
});

const PORT = process.env.PORT || 5000;
initializeDatabase()
  .then((pool) => {
    db = pool;
    app.listen(PORT, () => console.log(`API and MySQL running on http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error('MySQL connection failed:', error.message);
    process.exit(1);
  });