-- STAGE 7 migration: stock inventory columns on laptops
-- Run in the Supabase SQL editor (the supabase CLI is not available in this environment).

ALTER TABLE public.laptops
  ADD COLUMN IF NOT EXISTS stock INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS stock_updated_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_laptops_stock ON public.laptops (stock);

-- Backfill existing laptops with default stock so availability_status is accurate
UPDATE public.laptops
SET availability_status = CASE
  WHEN stock = 0 THEN 'Out of Stock'
  WHEN stock <= low_stock_threshold THEN 'Low Stock'
  ELSE 'In Stock'
END
WHERE availability_status IS NULL OR availability_status = '';
