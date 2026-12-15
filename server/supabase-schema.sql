CREATE TABLE IF NOT EXISTS public.users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.laptops (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  old_price INTEGER NOT NULL,
  processor TEXT NOT NULL,
  ram TEXT NOT NULL,
  storage TEXT NOT NULL,
  screen TEXT NOT NULL,
  rating NUMERIC(3,2) NOT NULL,
  use_type TEXT NOT NULL,
  image TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  phone TEXT NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  total INTEGER NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.order_items (
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  laptop_id TEXT NOT NULL,
  brand TEXT NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  PRIMARY KEY (order_id, laptop_id)
);

INSERT INTO public.laptops
  (id, brand, name, price, old_price, processor, ram, storage, screen, rating, use_type, image)
VALUES
  ('live-80', 'Huawei', 'Huawei Matebook X Pro', 116199, 128227, 'Slim, stylish laptop with a high-resolution touchscreen.', '75 in stock', 'No warranty', 'Ships overnight', 4.98, 'laptops', 'https://cdn.dummyjson.com/product-images/laptops/huawei-matebook-x-pro/thumbnail.webp'),
  ('live-79', 'Asus', 'Asus Zenbook Pro Dual Screen Laptop', 149399, 168129, 'High-performance dual-screen laptop for creative professionals.', '45 in stock', '3 year warranty', 'Ships in 1 month', 3.95, 'laptops', 'https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/thumbnail.webp'),
  ('live-78', 'Apple', 'Apple MacBook Pro 14 Inch Space Grey', 165999, 174167, 'Powerful Apple M1 Pro chip with a stunning Retina display.', '24 in stock', '3 year warranty', 'Ships in 2 weeks', 3.65, 'laptops', 'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp'),
  ('live-81', 'Lenovo', 'Lenovo Yoga 920', 91299, 97698, '2-in-1 convertible laptop with a flexible hinge.', '40 in stock', '6 months warranty', 'Ships in 2 weeks', 2.86, 'laptops', 'https://cdn.dummyjson.com/product-images/laptops/lenovo-yoga-920/thumbnail.webp'),
  ('live-82', 'Dell', 'New DELL XPS 13 9300 Laptop', 124499, 141300, 'Compact laptop with a borderless InfinityEdge display.', '74 in stock', '2 year warranty', 'Ships in 2 weeks', 2.67, 'laptops', 'https://cdn.dummyjson.com/product-images/laptops/new-dell-xps-13-9300-laptop/thumbnail.webp')
ON CONFLICT (id) DO UPDATE SET
  brand = EXCLUDED.brand,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  old_price = EXCLUDED.old_price,
  processor = EXCLUDED.processor,
  ram = EXCLUDED.ram,
  storage = EXCLUDED.storage,
  screen = EXCLUDED.screen,
  rating = EXCLUDED.rating,
  use_type = EXCLUDED.use_type,
  image = EXCLUDED.image;
