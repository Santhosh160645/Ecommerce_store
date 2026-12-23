-- ShopHub Admin Dashboard Migration
-- Adds all tables and columns required by the admin dashboard backend routes.
-- Run this in the Supabase SQL Editor.

-- ============================================
-- 1. Missing columns on laptops table (stage4)
-- ============================================
ALTER TABLE public.laptops
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS best_seller BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS stock_updated_at TIMESTAMPTZ;

-- ============================================
-- 2. Missing columns on categories table (stage4)
-- ============================================
ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS parent_id BIGINT REFERENCES public.categories(id) ON DELETE SET DEFAULT,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;

-- ============================================
-- 3. Brands table (stage4)
-- ============================================
CREATE TABLE IF NOT EXISTS public.brands (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;

INSERT INTO public.brands (name, slug, description) VALUES
  ('Apple', 'apple', 'MacBook and iMac'),
  ('Dell', 'dell', 'XPS, Inspiron and Latitude'),
  ('HP', 'hp', 'Pavilion, EliteBook and Pavilion'),
  ('Lenovo', 'lenovo', 'ThinkPad and IdeaPad'),
  ('Asus', 'asus', 'ROG, TUF and Zenbook'),
  ('Acer', 'acer', 'Nitro, Aspire and Swift')
ON CONFLICT (slug) DO NOTHING;

-- ============================================
-- 4. Reviews table (stage4)
-- ============================================
CREATE TABLE IF NOT EXISTS public.reviews (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  laptop_id TEXT NOT NULL REFERENCES public.laptops(id) ON DELETE CASCADE,
  user_phone TEXT,
  user_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  variant TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  helpful_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS reviews_laptop_status_idx ON public.reviews (laptop_id, status);
CREATE INDEX IF NOT EXISTS laptops_featured_idx ON public.laptops (is_featured DESC);
CREATE INDEX IF NOT EXISTS categories_parent_idx ON public.categories (parent_id);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 5. Addresses table (stage5)
-- ============================================
CREATE TABLE IF NOT EXISTS public.addresses (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Home',
  recipient TEXT NOT NULL,
  line1 TEXT NOT NULL,
  line2 TEXT DEFAULT '',
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'India',
  phone TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS addresses_user_phone_idx ON public.addresses (user_phone);
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 6. Order status history table (stage5)
-- ============================================
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS order_status_history_order_idx ON public.order_status_history (order_id);

INSERT INTO public.order_status_history (order_id, status, note)
SELECT o.id, o.status, 'Order placed'
FROM public.orders o
WHERE NOT EXISTS (
  SELECT 1 FROM public.order_status_history h WHERE h.order_id = o.id
);

ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 7. Wishlist items table (stage6)
-- ============================================
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  laptop_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_phone, laptop_id)
);

ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_wishlist_items_user ON public.wishlist_items (user_phone);
CREATE INDEX IF NOT EXISTS idx_wishlist_items_laptop ON public.wishlist_items (laptop_id);

-- ============================================
-- 8. RLS on all tables (ensure)
-- ============================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laptops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laptop_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
