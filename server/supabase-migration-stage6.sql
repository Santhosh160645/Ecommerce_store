-- Stage 6: per-user wishlist backed by Supabase.
-- Run in the Supabase SQL editor (the supabase CLI is not available in this environment).

CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  laptop_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_phone, laptop_id)
);

ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_wishlist_items_user
  ON public.wishlist_items (user_phone);

CREATE INDEX IF NOT EXISTS idx_wishlist_items_laptop
  ON public.wishlist_items (laptop_id);