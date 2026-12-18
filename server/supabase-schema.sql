CREATE TABLE IF NOT EXISTS public.users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  is_admin BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.laptops (
  id TEXT PRIMARY KEY,
  brand TEXT NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  old_price INTEGER NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  processor TEXT NOT NULL,
  ram TEXT NOT NULL,
  storage TEXT NOT NULL,
  screen TEXT NOT NULL,
  graphics TEXT NOT NULL DEFAULT '',
  battery TEXT NOT NULL DEFAULT '',
  os TEXT NOT NULL DEFAULT '',
  weight TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  rating NUMERIC(3,2) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  purchase_count INTEGER NOT NULL DEFAULT 0,
  use_type TEXT NOT NULL,
  image TEXT NOT NULL,
  discount_percentage INTEGER NOT NULL DEFAULT 0,
  coupon TEXT NOT NULL DEFAULT '',
  shipping_information TEXT NOT NULL DEFAULT '',
  return_policy TEXT NOT NULL DEFAULT '',
  warranty_information TEXT NOT NULL DEFAULT '',
  sku TEXT NOT NULL DEFAULT '',
  availability_status TEXT NOT NULL DEFAULT 'In Stock',
  dimensions TEXT NOT NULL DEFAULT '',
  variants JSONB NOT NULL DEFAULT '[]',
  bank_offers JSONB NOT NULL DEFAULT '[]',
  material TEXT NOT NULL DEFAULT '',
  recommended_uses TEXT NOT NULL DEFAULT '',
  shape TEXT NOT NULL DEFAULT '',
  care_instructions TEXT NOT NULL DEFAULT '',
  included_components TEXT NOT NULL DEFAULT '',
  about_bullets JSONB NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS public.laptop_images (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  laptop_id TEXT NOT NULL REFERENCES public.laptops(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE RESTRICT,
  date TIMESTAMPTZ NOT NULL,
  total INTEGER NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.order_items (
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  laptop_id TEXT NOT NULL REFERENCES public.laptops(id) ON DELETE RESTRICT,
  brand TEXT NOT NULL,
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  PRIMARY KEY (order_id, laptop_id)
);

CREATE TABLE IF NOT EXISTS public.categories (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.coupons (
  code TEXT PRIMARY KEY,
  discount_percent INTEGER NOT NULL,
  min_order_amount INTEGER DEFAULT 0,
  max_discount INTEGER DEFAULT 0,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  usage_limit INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'string',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laptops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laptop_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Insert default categories
INSERT INTO public.categories (name, slug, description) VALUES
  ('Laptops', 'laptops', 'All laptop products'),
  ('Smartphones', 'smartphones', 'Mobile phones and accessories'),
  ('Tablets', 'tablets', 'Tablet devices'),
  ('Audio', 'audio', 'Headphones, speakers, earbuds'),
  ('Gaming', 'gaming', 'Gaming laptops and accessories'),
  ('Business', 'business', 'Business laptops and workstations'),
  ('Student', 'student', 'Budget laptops for students'),
  ('Creative', 'creative', 'Laptops for creative professionals')
ON CONFLICT (slug) DO NOTHING;

-- Insert default site settings
INSERT INTO public.site_settings (key, value, type) VALUES
  ('site_name', 'ShopHub', 'string'),
  ('site_tagline', 'Everything You Love. One Place.', 'string'),
  ('hero_banner_enabled', 'true', 'boolean'),
  ('deals_section_enabled', 'true', 'boolean')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.laptops
  (id, brand, name, price, old_price, description, processor, ram, storage, screen, graphics, battery, os, weight, image_url, rating, stock, purchase_count, use_type, image, discount_percentage, coupon, shipping_information, return_policy, warranty_information, sku, availability_status, dimensions, variants, bank_offers, material, recommended_uses, shape, care_instructions, included_components, about_bullets)
VALUES
  ('lap-101', 'Apple', 'MacBook Air M2', 99990, 114900, 'Ultra-thin laptop with Apple M2 chip, brilliant 13.6-inch Liquid Retina display, and all-day battery life.', 'Apple M2', '8 GB', '256 GB SSD', '13.6 inch', 'Apple 8-core GPU', 'Up to 18 hours', 'macOS', '1.24 kg', 'https://placehold.co/800x600/e8efee/0f6b6b?text=MacBook+Air+M2', 4.7, 24, 120, 'Creative', 'https://placehold.co/600x450/e8efee/0f6b6b?text=MacBook+Air+M2', 13, 'AMZ2', 'FREE delivery Saturday, 19 December on orders over ₹499', '10 days returnable', '1 year manufacturer warranty', 'MBA-M2-256', 'In Stock', '30.41 x 21.24 x 1.13 cm', '[{"id":"v1","name":"Space Gray"},{"id":"v2","name":"Silver"},{"id":"v3","name":"Starlight"}]', '[{"id":"bo1","text":"Upto ₹1,500.00 discount on select Credit Cards"},{"id":"bo2","text":"3% off any 2, 4% off any 3"}]', 'Aluminum', 'Everyday computing, creative work, office tasks', 'Slim laptop', 'Wipe with soft, dry cloth', 'MacBook Air, power adapter, USB-C cable', '["Apple M2 chip with 8-core CPU and 8-core GPU","13.6-inch Liquid Retina display with 500 nits brightness","Up to 18 hours of battery life","8GB unified memory and 256GB SSD storage","Backlit Magic Keyboard with Touch ID","Two Thunderbolt / USB 4 ports"]'),
  ('lap-102', 'Dell', 'XPS 13 9300', 124499, 141300, 'Compact premium laptop with borderless InfinityEdge display and 11th Gen Intel Core performance.', 'Intel Core i7-1165G7', '16 GB', '512 GB SSD', '13.4 inch', 'Intel Iris Xe Graphics', 'Up to 12 hours', 'Windows 11', '1.23 kg', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Dell+XPS+13', 4.5, 30, 95, 'Business', 'https://placehold.co/600x450/e8efee/0f6b6b?text=Dell+XPS+13', 12, 'DELL5', 'FREE delivery Saturday, 19 December on orders over ₹499', '10 days returnable', '1 year manufacturer warranty', 'XPS13-9300', 'In Stock', '29.6 x 19.9 x 1.48 cm', '[{"id":"v1","name":"Platinum Silver"},{"id":"v2","name":"Pale Red"}]', '[{"id":"bo1","text":"Upto ₹2,000.00 discount on HDFC Bank Credit Cards"}]', 'Aluminum and carbon fiber', 'Business productivity, content creation, multitasking', 'Ultra-slim laptop', 'Clean with microfiber cloth', 'Dell XPS 13, power adapter, user guide', '["11th Gen Intel Core i7-1165G7 processor","13.4-inch InfinityEdge touch display","16GB LPDDR4x memory and 512GB SSD","Intel Iris Xe Graphics","Windows 11 Home","Dell PremierColor and eyesafe display"]'),
  ('lap-103', 'HP', 'Pavilion 14', 52990, 61990, 'Everyday laptop for students with Intel Core i5 and a large 14-inch Full HD display.', 'Intel Core i5-1235U', '16 GB', '512 GB SSD', '14 inch', 'Intel Iris Xe Graphics', 'Up to 9 hours', 'Windows 11', '1.41 kg', 'https://placehold.co/800x600/e8efee/0f6b6b?text=HP+Pavilion+14', 4.4, 40, 80, 'Student', 'https://placehold.co/600x450/e8efee/0f6b6b?text=HP+Pavilion+14', 15, 'STUDENT10', 'FREE delivery Saturday, 19 December on orders over ₹499', '10 days returnable', '1 year manufacturer warranty', 'HP14-PAV', 'In Stock', '32.4 x 23.6 x 1.79 cm', '[{"id":"v1","name":"Natural Silver"},{"id":"v2","name":"Warm Gold"}]', '[{"id":"bo1","text":"Upto ₹1,000.00 discount on select Credit Cards"}]', 'Plastic and metal', 'Student assignments, web browsing, media streaming', 'Standard laptop', 'Clean keyboard with compressed air', 'HP Pavilion 14, power cord, warranty card', '["Intel Core i5-1235U processor","14-inch Full HD (1920 x 1080) display","16GB DDR4 RAM and 512GB PCIe SSD","Integrated Intel Iris Xe Graphics","HP Fast Charge technology","HD webcam with privacy shutter"]'),
  ('lap-104', 'Lenovo', 'IdeaPad Slim 3', 38990, 47990, 'Budget-friendly laptop with AMD Ryzen 5, ideal for home and student use.', 'AMD Ryzen 5 5500U', '8 GB', '512 GB SSD', '15.6 inch', 'AMD Radeon Graphics', 'Up to 9 hours', 'Windows 11', '1.63 kg', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Lenovo+IdeaPad+Slim+3', 4.2, 35, 70, 'Student', 'https://placehold.co/600x450/e8efee/0f6b6b?text=Lenovo+IdeaPad+Slim+3', 19, 'LENOVO15', 'FREE delivery Saturday, 19 December on orders over ₹499', '10 days returnable', '1 year manufacturer warranty', 'LENOVO-SLIM3', 'In Stock', '35.96 x 23.6 x 1.99 cm', '[{"id":"v1","name":"Arctic Grey"},{"id":"v2","name":"Abyss Blue"}]', '[{"id":"bo1","text":"Upto ₹800.00 discount on select Credit Cards"}]', 'Plastic', 'Home use, student work, basic computing', 'Traditional laptop', 'Wipe surface with damp cloth', 'Lenovo IdeaPad Slim 3, charger, quick start guide', '["AMD Ryzen 5 5500U mobile processor","15.6-inch Full HD anti-glare display","8GB DDR4 RAM and 512GB M.2 SSD","AMD Radeon Graphics","Windows 11 Home","720p HD webcam with privacy shutter"]'),
  ('lap-105', 'Asus', 'TUF Gaming F15', 69990, 82990, 'Gaming laptop with NVIDIA GTX graphics, 144Hz display, and durable military-grade build.', 'Intel Core i7-11800H', '16 GB', '1 TB SSD', '15.6 inch', 'NVIDIA GTX 1650', 'Up to 8 hours', 'Windows 11', '2.30 kg', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Asus+TUF+Gaming+F15', 4.5, 18, 60, 'Gaming', 'https://placehold.co/600x450/e8efee/0f6b6b?text=Asus+TUF+Gaming+F15', 16, 'GAMING10', 'FREE delivery Saturday, 19 December on orders over ₹499', '10 days returnable', '2 years manufacturer warranty', 'ASUS-TUF-F15', 'In Stock', '35.9 x 25.6 x 2.34 cm', '[{"id":"v1","name":"Eclipse Gray"},{"id":"v2","name":"Bonfire Black"}]', '[{"id":"bo1","text":"Upto ₹2,500.00 discount on select Credit Cards"}]', 'Plastic with honeycomb pattern', 'Gaming, esports, video editing', 'Gaming laptop', 'Clean vents regularly', 'Asus TUF F15, power adapter, warranty card', '["Intel Core i7-11800H processor","15.6-inch 144Hz Full HD display","16GB DDR4 RAM and 1TB PCIe SSD","NVIDIA GeForce GTX 1650 4GB GDDR6","Military-grade durable chassis","Windows 11 Home"]'),
  ('lap-106', 'Acer', 'Nitro 5', 74990, 89990, 'Performance gaming laptop with AMD Ryzen 7 and NVIDIA RTX graphics for smooth gameplay.', 'AMD Ryzen 7 5800H', '16 GB', '1 TB SSD', '15.6 inch', 'NVIDIA RTX 3050', 'Up to 8 hours', 'Windows 11', '2.20 kg', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Acer+Nitro+5', 4.4, 22, 55, 'Gaming', 'https://placehold.co/600x450/e8efee/0f6b6b?text=Acer+Nitro+5', 17, 'NITRO5', 'FREE delivery Saturday, 19 December on orders over ₹499', '10 days returnable', '2 years manufacturer warranty', 'ACER-NITRO5', 'In Stock', '35.9 x 25.4 x 2.5 cm', '[{"id":"v1","name":"Obsidian Black"},{"id":"v2","name":"Shale Gray"}]', '[{"id":"bo1","text":"Upto ₹2,000.00 discount on select Credit Cards"}]', 'Plastic', 'Gaming, streaming, creative work', 'Gaming laptop', 'Use compressed air for vents', 'Acer Nitro 5, power brick, manual', '["AMD Ryzen 7 5800H processor","15.6-inch Full HD 144Hz display","16GB DDR4 RAM and 1TB NVMe SSD","NVIDIA GeForce RTX 3050 4GB","Acer CoolBoost technology","Windows 11 Home"]'),
  ('lap-107', 'Lenovo', 'ThinkPad E14', 64990, 76990, 'Business laptop with legendary ThinkPad keyboard, Intel Core i5, and reliable security.', 'Intel Core i5-1235U', '16 GB', '512 GB SSD', '14 inch', 'Intel Iris Xe Graphics', 'Up to 10 hours', 'Windows 11', '1.49 kg', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Lenovo+ThinkPad+E14', 4.3, 28, 45, 'Business', 'https://placehold.co/600x450/e8efee/0f6b6b?text=Lenovo+ThinkPad+E14', 16, 'BIZ20', 'FREE delivery Saturday, 19 December on orders over ₹499', '10 days returnable', '3 years manufacturer warranty', 'TP-E14-G4', 'In Stock', '32.9 x 23.2 x 1.79 cm', '[{"id":"v1","name":"Black"},{"id":"v2","name":"Mineral Gray"}]', '[{"id":"bo1","text":"Upto ₹3,000.00 discount on select Credit Cards"}]', 'Aluminum and plastic', 'Office work, business travel, video conferencing', 'Business laptop', 'Clean with electronics-safe wipes', 'ThinkPad E14, power adapter, ThinkShield guide', '["Intel Core i5-1235U processor","14-inch Full HD anti-glare display","16GB DDR4 RAM and 512GB SSD","Intel Iris Xe Graphics","ThinkShield security features","Spill-resistant keyboard with TrackPoint"]'),
  ('lap-108', 'HP', 'EliteBook 840', 89990, 104990, 'Premium business laptop with Intel Core i7, long battery life, and enterprise-grade security.', 'Intel Core i7-1255U', '16 GB', '512 GB SSD', '14 inch', 'Intel Iris Xe Graphics', 'Up to 14 hours', 'Windows 11', '1.36 kg', 'https://placehold.co/800x600/e8efee/0f6b6b?text=HP+EliteBook+840', 4.5, 20, 40, 'Business', 'https://placehold.co/600x450/e8efee/0f6b6b?text=HP+EliteBook+840', 14, 'PREMIUM10', 'FREE delivery Saturday, 19 December on orders over ₹499', '10 days returnable', '3 years manufacturer warranty', 'HP-EB840-G9', 'In Stock', '32.3 x 21.8 x 1.79 cm', '[{"id":"v1","name":"Natural Silver"},{"id":"v2","name":"Atmosphere"}]', '[{"id":"bo1","text":"Upto ₹2,500.00 discount on select Credit Cards"}]', 'Aluminum', 'Executive computing, business presentations', 'Premium business laptop', 'Use microfiber cloth only', 'EliteBook 840, charger, business card', '["Intel Core i7-1255U processor","14-inch Full HD display with privacy filter","16GB DDR5 RAM and 512GB SSD","Intel Iris Xe Graphics","HP Wolf Security for business","Long battery life with fast charge"]')
ON CONFLICT (id) DO UPDATE SET
  brand = EXCLUDED.brand,
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  old_price = EXCLUDED.old_price,
  description = EXCLUDED.description,
  processor = EXCLUDED.processor,
  ram = EXCLUDED.ram,
  storage = EXCLUDED.storage,
  screen = EXCLUDED.screen,
  graphics = EXCLUDED.graphics,
  battery = EXCLUDED.battery,
  os = EXCLUDED.os,
  weight = EXCLUDED.weight,
  image_url = EXCLUDED.image_url,
  rating = EXCLUDED.rating,
  stock = EXCLUDED.stock,
  purchase_count = EXCLUDED.purchase_count,
  use_type = EXCLUDED.use_type,
  image = EXCLUDED.image,
  discount_percentage = EXCLUDED.discount_percentage,
  coupon = EXCLUDED.coupon,
  shipping_information = EXCLUDED.shipping_information,
  return_policy = EXCLUDED.return_policy,
  warranty_information = EXCLUDED.warranty_information,
  sku = EXCLUDED.sku,
  availability_status = EXCLUDED.availability_status,
  dimensions = EXCLUDED.dimensions,
  variants = EXCLUDED.variants,
  bank_offers = EXCLUDED.bank_offers,
  material = EXCLUDED.material,
  recommended_uses = EXCLUDED.recommended_uses,
  shape = EXCLUDED.shape,
  care_instructions = EXCLUDED.care_instructions,
  included_components = EXCLUDED.included_components,
  about_bullets = EXCLUDED.about_bullets;

INSERT INTO public.laptop_images (laptop_id, image_url) VALUES
  ('lap-101', 'https://placehold.co/800x600/e8efee/0f6b6b?text=MacBook+Air+M2+1'),
  ('lap-101', 'https://placehold.co/800x600/e8efee/0f6b6b?text=MacBook+Air+M2+2'),
  ('lap-101', 'https://placehold.co/800x600/e8efee/0f6b6b?text=MacBook+Air+M2+3'),
  ('lap-102', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Dell+XPS+13+1'),
  ('lap-102', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Dell+XPS+13+2'),
  ('lap-103', 'https://placehold.co/800x600/e8efee/0f6b6b?text=HP+Pavilion+14+1'),
  ('lap-104', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Lenovo+IdeaPad+Slim+3+1'),
  ('lap-105', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Asus+TUF+Gaming+F15+1'),
  ('lap-106', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Acer+Nitro+5+1'),
  ('lap-107', 'https://placehold.co/800x600/e8efee/0f6b6b?text=Lenovo+ThinkPad+E14+1'),
  ('lap-108', 'https://placehold.co/800x600/e8efee/0f6b6b?text=HP+EliteBook+840+1')
ON CONFLICT DO NOTHING;
