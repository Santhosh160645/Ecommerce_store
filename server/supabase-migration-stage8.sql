-- STAGE 8 migration: multi-vendor seller portal tables
-- Run this in the Supabase SQL Editor. Non-destructive: uses IF NOT EXISTS / ADD COLUMN IF NOT EXISTS.

-- ============================================
-- 1. Add role and seller columns to users table
-- ============================================
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'customer'
  CHECK (role IN ('customer', 'seller', 'admin')),
  ADD COLUMN IF NOT EXISTS seller_status TEXT DEFAULT 'pending'
  CHECK (seller_status IN ('pending', 'approved', 'rejected', 'suspended'));

-- Backfill existing admins
UPDATE public.users
SET role = 'admin'
WHERE is_admin = true AND role = 'customer';

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users (role);
CREATE INDEX IF NOT EXISTS idx_users_seller_status ON public.users (seller_status);

-- ============================================
-- 2. Add seller_phone and status to laptops table
-- ============================================
ALTER TABLE public.laptops
  ADD COLUMN IF NOT EXISTS seller_phone TEXT REFERENCES public.users(phone) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'published'
  CHECK (status IN ('draft', 'pending', 'published', 'rejected', 'inactive'));

CREATE INDEX IF NOT EXISTS idx_laptops_seller_phone ON public.laptops (seller_phone);
CREATE INDEX IF NOT EXISTS idx_laptops_status ON public.laptops (status);

-- ============================================
-- 3. Add seller_phone to order_items table (multi-seller order support)
-- ============================================
ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS seller_phone TEXT REFERENCES public.users(phone) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_order_items_seller_phone ON public.order_items (seller_phone);

-- ============================================
-- 4. Seller profiles table
-- ============================================
CREATE TABLE IF NOT EXISTS public.seller_profiles (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  store_name TEXT NOT NULL DEFAULT '',
  store_slug TEXT NOT NULL DEFAULT '',
  store_description TEXT DEFAULT '',
  business_category TEXT DEFAULT '',
  business_address TEXT DEFAULT '',
  city TEXT DEFAULT '',
  state TEXT DEFAULT '',
  postal_code TEXT DEFAULT '',
  store_logo TEXT DEFAULT '',
  business_website TEXT DEFAULT '',
  registration_details TEXT DEFAULT '',
  commission_rate NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_phone),
  UNIQUE (store_slug)
);

CREATE INDEX IF NOT EXISTS idx_seller_profiles_user_phone ON public.seller_profiles (user_phone);
CREATE INDEX IF NOT EXISTS idx_seller_profiles_store_slug ON public.seller_profiles (store_slug);
CREATE INDEX IF NOT EXISTS idx_seller_profiles_status ON public.seller_profiles (status);

ALTER TABLE public.seller_profiles ENABLE ROW LEVEL SECURITY;

-- RLS: sellers manage own profile, public can read approved profiles
CREATE POLICY "Sellers can manage own profile" ON public.seller_profiles
  FOR ALL USING (auth.uid()::text = user_phone OR EXISTS (
    SELECT 1 FROM public.users WHERE phone = auth.uid()::text AND role IN ('seller', 'admin')
  ));
CREATE POLICY "Public can read approved seller profiles" ON public.seller_profiles
  FOR SELECT USING (status = 'approved');

-- ============================================
-- 5. Stores table (public storefront metadata)
-- ============================================
CREATE TABLE IF NOT EXISTS public.stores (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  seller_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  slug TEXT NOT NULL DEFAULT '',
  description TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (seller_phone),
  UNIQUE (slug)
);

CREATE INDEX IF NOT EXISTS idx_stores_seller_phone ON public.stores (seller_phone);
CREATE INDEX IF NOT EXISTS idx_stores_slug ON public.stores (slug);
CREATE INDEX IF NOT EXISTS idx_stores_is_active ON public.stores (is_active);

ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers manage own store" ON public.stores
  FOR ALL USING (auth.uid()::text = seller_phone OR EXISTS (
    SELECT 1 FROM public.users WHERE phone = auth.uid()::text AND role = 'admin'
  ));
CREATE POLICY "Public can read active stores" ON public.stores
  FOR SELECT USING (is_active = true);

-- ============================================
-- 6. Seller transactions table (earnings/payouts)
-- ============================================
CREATE TABLE IF NOT EXISTS public.seller_transactions (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  seller_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  order_id TEXT REFERENCES public.orders(id) ON DELETE SET NULL,
  order_item_id TEXT,
  gross_amount INTEGER NOT NULL DEFAULT 0,
  commission_percent NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  commission_amount INTEGER NOT NULL DEFAULT 0,
  net_amount INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'paid', 'refunded', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_seller_transactions_seller_phone ON public.seller_transactions (seller_phone);
CREATE INDEX IF NOT EXISTS idx_seller_transactions_order_id ON public.seller_transactions (order_id);
CREATE INDEX IF NOT EXISTS idx_seller_transactions_status ON public.seller_transactions (status);

ALTER TABLE public.seller_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Sellers read own transactions" ON public.seller_transactions
  FOR SELECT USING (auth.uid()::text = seller_phone OR EXISTS (
    SELECT 1 FROM public.users WHERE phone = auth.uid()::text AND role = 'admin'
  ));

-- ============================================
-- 7. Notifications table
-- ============================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'info'
    CHECK (type IN ('order', 'inventory', 'review', 'product', 'payout', 'admin', 'info')),
  title TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_phone ON public.notifications (user_phone);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications (is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications (created_at DESC);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own notifications" ON public.notifications
  FOR ALL USING (auth.uid()::text = user_phone OR EXISTS (
    SELECT 1 FROM public.users WHERE phone = auth.uid()::text AND role = 'admin'
  ));

-- ============================================
-- 8. Seller conversations table (customer-seller messaging)
-- ============================================
CREATE TABLE IF NOT EXISTS public.seller_conversations (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  seller_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  laptop_id TEXT REFERENCES public.laptops(id) ON DELETE SET NULL,
  subject TEXT DEFAULT '',
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (customer_phone, seller_phone, laptop_id)
);

CREATE INDEX IF NOT EXISTS idx_seller_conversations_customer ON public.seller_conversations (customer_phone);
CREATE INDEX IF NOT EXISTS idx_seller_conversations_seller ON public.seller_conversations (seller_phone);

ALTER TABLE public.seller_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants read own conversations" ON public.seller_conversations
  FOR ALL USING (auth.uid()::text = customer_phone OR auth.uid()::text = seller_phone OR EXISTS (
    SELECT 1 FROM public.users WHERE phone = auth.uid()::text AND role = 'admin'
  ));

-- ============================================
-- 9. Seller messages table
-- ============================================
CREATE TABLE IF NOT EXISTS public.seller_messages (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  conversation_id BIGINT NOT NULL REFERENCES public.seller_conversations(id) ON DELETE CASCADE,
  sender_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_seller_messages_conversation ON public.seller_messages (conversation_id);
CREATE INDEX IF NOT EXISTS idx_seller_messages_sender ON public.seller_messages (sender_phone);
CREATE INDEX IF NOT EXISTS idx_seller_messages_created_at ON public.seller_messages (created_at);

ALTER TABLE public.seller_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants read own messages" ON public.seller_messages
  FOR ALL USING (EXISTS (
    SELECT 1 FROM public.seller_conversations sc
    WHERE sc.id = conversation_id
      AND (sc.customer_phone = auth.uid()::text OR sc.seller_phone = auth.uid()::text)
  ) OR EXISTS (
    SELECT 1 FROM public.users WHERE phone = auth.uid()::text AND role = 'admin'
  ));

-- ============================================
-- 10. Update RLS on existing tables for seller access
-- ============================================

-- Sellers can read all public products (for catalog integration)
-- Admin policies already exist; sellers need read access to products they own
-- The existing laptops RLS policies allow public read; sellers manage own via backend auth

-- Sellers can read order items that belong to them (handled via backend middleware)
-- No additional RLS needed here; backend enforces seller_phone matching
