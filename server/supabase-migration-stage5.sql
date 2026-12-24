-- STAGE 5 migration: customer addresses + order tracking timeline
CREATE TABLE IF NOT EXISTS public.addresses (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_phone TEXT NOT NULL REFERENCES public.users(phone) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Home',
  recipient TEXT NOT NULL,
  line1 TEXT NOT NULL,
  line2 TEXT,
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

-- Link orders to delivery address
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS address_id BIGINT REFERENCES public.addresses(id) ON DELETE SET NULL;

-- Order status timeline
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS order_status_history_order_idx ON public.order_status_history (order_id);

-- Order tracking timeline: status history per order
CREATE TABLE IF NOT EXISTS public.order_status_history (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS order_status_history_order_idx ON public.order_status_history (order_id);

ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

-- Seed an initial history row for existing orders so the timeline is complete
INSERT INTO public.order_status_history (order_id, status, note)
SELECT o.id, o.status, 'Order placed'
FROM public.orders o
WHERE NOT EXISTS (
  SELECT 1 FROM public.order_status_history h WHERE h.order_id = o.id
);