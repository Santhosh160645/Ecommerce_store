-- STAGE 4 migration: brands, subcategories, review moderation, featured flags, inventory thresholds
ALTER TABLE public.laptops
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS best_seller BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS stock_updated_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS public.brands (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS parent_id BIGINT REFERENCES public.categories(id) ON DELETE SET DEFAULT,
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;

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

ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Seed the default brands so the admin brand list is useful immediately
INSERT INTO public.brands (name, slug, description) VALUES
  ('Apple', 'apple', 'MacBook and iMac'),
  ('Dell', 'dell', 'XPS, Inspiron and Latitude'),
  ('HP', 'hp', 'Pavilion, EliteBook and Pavilion'),
  ('Lenovo', 'lenovo', 'ThinkPad and IdeaPad'),
  ('Asus', 'asus', 'ROG, TUF and Zenbook'),
  ('Acer', 'acer', 'Nitro, Aspire and Swift')
ON CONFLICT (slug) DO NOTHING;