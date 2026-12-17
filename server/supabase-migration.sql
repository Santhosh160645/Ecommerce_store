ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS password_hash TEXT,
  ADD COLUMN IF NOT EXISTS is_admin BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_phone_fkey,
  ADD CONSTRAINT orders_phone_fkey
    FOREIGN KEY (phone) REFERENCES public.users(phone) ON DELETE RESTRICT;

ALTER TABLE public.order_items
  DROP CONSTRAINT IF EXISTS order_items_laptop_id_fkey,
  ADD CONSTRAINT order_items_laptop_id_fkey
    FOREIGN KEY (laptop_id) REFERENCES public.laptops(id) ON DELETE RESTRICT;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laptops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
