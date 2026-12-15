const mysql = require('mysql2/promise');

const connectionConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  allowPublicKeyRetrieval: true,
};

const databaseName = process.env.DB_NAME || 'lapstore';

const seedLaptops = [
  {
    external_id: 'live-80',
    brand: 'Huawei',
    name: 'Huawei Matebook X Pro',
    price: 116199,
    old_price: 128227,
    processor: 'Slim, stylish laptop with a high-resolution touchscreen.',
    ram: '75 in stock',
    storage: 'No warranty',
    screen: 'Ships overnight',
    rating: 4.98,
    use_type: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/thumbnail.webp',
  },
  {
    external_id: 'live-79',
    brand: 'Asus',
    name: 'Asus Zenbook Pro Dual Screen Laptop',
    price: 149399,
    old_price: 168129,
    processor: 'High-performance dual-screen laptop for creative professionals.',
    ram: '45 in stock',
    storage: '3 year warranty',
    screen: 'Ships in 1 month',
    rating: 3.95,
    use_type: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/thumbnail.webp',
  },
  {
    external_id: 'live-78',
    brand: 'Apple',
    name: 'Apple MacBook Pro 14 Inch Space Grey',
    price: 165999,
    old_price: 174167,
    processor: 'Powerful Apple M1 Pro chip with a stunning Retina display.',
    ram: '24 in stock',
    storage: '3 year warranty',
    screen: 'Ships in 2 weeks',
    rating: 3.65,
    use_type: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp',
  },
  {
    external_id: 'live-81',
    brand: 'Lenovo',
    name: 'Lenovo Yoga 920',
    price: 91299,
    old_price: 97698,
    processor: '2-in-1 convertible laptop with a flexible hinge.',
    ram: '40 in stock',
    storage: '6 months warranty',
    screen: 'Ships in 2 weeks',
    rating: 2.86,
    use_type: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/thumbnail.webp',
  },
  {
    external_id: 'live-82',
    brand: 'Dell',
    name: 'New DELL XPS 13 9300 Laptop',
    price: 124499,
    old_price: 141300,
    processor: 'Compact laptop with a borderless InfinityEdge display.',
    ram: '74 in stock',
    storage: '2 year warranty',
    screen: 'Ships in 2 weeks',
    rating: 2.67,
    use_type: 'laptops',
    image: 'https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/thumbnail.webp',
  },
];

async function initializeDatabase() {
  const admin = await mysql.createConnection(connectionConfig);
  await admin.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
  await admin.end();

  const pool = mysql.createPool({ ...connectionConfig, database: databaseName });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(10) NOT NULL UNIQUE,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      PRIMARY KEY (id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS laptops (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      external_id VARCHAR(50) NOT NULL UNIQUE,
      brand VARCHAR(80) NOT NULL,
      name VARCHAR(255) NOT NULL,
      price INT NOT NULL,
      old_price INT NOT NULL,
      processor TEXT NOT NULL,
      ram VARCHAR(100) NOT NULL,
      storage VARCHAR(100) NOT NULL,
      screen VARCHAR(100) NOT NULL,
      rating DECIMAL(3,2) NOT NULL,
      use_type VARCHAR(80) NOT NULL,
      image TEXT NOT NULL,
      PRIMARY KEY (id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(20) NOT NULL,
      phone VARCHAR(10) NOT NULL,
      date DATETIME NOT NULL,
      total INT NOT NULL,
      status VARCHAR(40) NOT NULL,
      PRIMARY KEY (id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      order_id VARCHAR(20) NOT NULL,
      laptop_id VARCHAR(50) NOT NULL,
      brand VARCHAR(80) NOT NULL,
      name VARCHAR(255) NOT NULL,
      price INT NOT NULL,
      quantity INT NOT NULL,
      PRIMARY KEY (order_id, laptop_id),
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )
  `);

  for (const laptop of seedLaptops) {
    await pool.query(
      `INSERT INTO laptops
        (external_id, brand, name, price, old_price, processor, ram, storage, screen, rating, use_type, image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        brand = VALUES(brand), name = VALUES(name), price = VALUES(price),
        old_price = VALUES(old_price), processor = VALUES(processor),
        ram = VALUES(ram), storage = VALUES(storage), screen = VALUES(screen),
        rating = VALUES(rating), use_type = VALUES(use_type), image = VALUES(image)`,
      Object.values(laptop)
    );
  }

  return pool;
}

module.exports = { initializeDatabase };
