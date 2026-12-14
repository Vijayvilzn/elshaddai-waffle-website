-- Elshaddai admin, menu and order storage
create extension if not exists "pgcrypto";

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Waffles',
  description text not null default '',
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  sort_order integer not null default 0,
  is_available boolean not null default true,
  track_stock boolean not null default false,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.menu_items add column if not exists track_stock boolean not null default false;
alter table public.menu_items add column if not exists stock_quantity integer not null default 0;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  address text,
  notes text,
  payment_method text not null check (payment_method in ('cod', 'upi')),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed')),
  status text not null default 'new' check (status in ('new', 'accepted', 'preparing', 'ready', 'completed', 'cancelled')),
  total_amount numeric(10,2) not null check (total_amount >= 0),
  items jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create unique index if not exists menu_items_name_category_key
  on public.menu_items (name, category);

insert into public.menu_items (name, category, description, price, sort_order)
values
  ('Classic Waffle', 'Waffles', 'Crispy, fluffy and freshly made.', 89, 10),
  ('White Chocolate Waffle', 'Waffles', 'Warm waffle finished with creamy white chocolate.', 89, 20),
  ('Honey Waffle', 'Waffles', 'Golden waffle with a smooth honey drizzle.', 89, 30),
  ('Dark Chocolate Waffle', 'Waffles', 'Rich dark chocolate over a warm Belgian waffle.', 99, 40),
  ('Strawberry Waffle', 'Waffles', 'Fresh strawberry flavour with a sweet finish.', 119, 50),
  ('Butterscotch Waffle', 'Waffles', 'Butterscotch drizzle and a buttery crunch.', 119, 60),
  ('Blueberry Waffle', 'Waffles', 'Blueberry topping with a fresh fruity finish.', 129, 70),
  ('KitKat Waffle', 'Waffles', 'Crunchy KitKat pieces with chocolate drizzle.', 129, 80),
  ('Nutella Waffle', 'Waffles', 'A generous Nutella spread on a fresh waffle.', 129, 90),
  ('Oreo Waffle', 'Waffles', 'Oreo crumble, cream and chocolate goodness.', 129, 100),
  ('Double Chocolate Waffle', 'Waffles', 'Double the chocolate for a rich dessert treat.', 129, 110),
  ('Cookies and Cream Waffle', 'Waffles', 'Creamy cookies and cream on a crisp waffle.', 149, 120),
  ('Cotton Candy Waffle', 'Waffles', 'A colourful, fun and sweet waffle creation.', 149, 130),
  ('Triple Chocolate Waffle', 'Waffles', 'Three layers of chocolate in every bite.', 149, 140),
  ('Biscoff Waffle', 'Waffles', 'Caramelised biscuit spread and crunchy Biscoff.', 149, 150),
  ('Pistachio Waffle', 'Waffles', 'Pistachio topping with a delicate nutty finish.', 159, 160),
  ('Hot Chocolate', 'Drinks', 'Rich Belgian cocoa with a smooth finish.', 99, 200),
  ('Cold Coffee', 'Drinks', 'Chilled coffee blended fresh to order.', 109, 210),
  ('Chocolate Fudge Shake', 'Milkshakes', 'Thick chocolate shake with a fudge finish.', 149, 300),
  ('Oreo Storm', 'Milkshakes', 'Crushed Oreos blended into a creamy shake.', 159, 310),
  ('Extra Ice Cream Scoop', 'Add-ons', 'Add a scoop of your favourite ice cream.', 40, 400),
  ('Chocolate Sauce', 'Add-ons', 'Extra drizzle of rich chocolate sauce.', 20, 410)
on conflict (name, category) do nothing;

alter table public.admin_users enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "Public can see available menu" on public.menu_items;
create policy "Public can see available menu" on public.menu_items
  for select using (is_available = true or public.is_admin());

drop policy if exists "Admins manage menu" on public.menu_items;
create policy "Admins manage menu" on public.menu_items
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Customers can create orders" on public.orders;
create policy "Customers can create orders" on public.orders
  for insert to anon, authenticated with check (true);

drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders" on public.orders
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings" on public.site_settings
  for select using (true);

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public)
values ('menu-images', 'menu-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Anyone can view menu images" on storage.objects;
create policy "Anyone can view menu images" on storage.objects
  for select using (bucket_id = 'menu-images');

drop policy if exists "Admins upload menu images" on storage.objects;
create policy "Admins upload menu images" on storage.objects
  for insert to authenticated with check (bucket_id = 'menu-images' and public.is_admin());

drop policy if exists "Admins update menu images" on storage.objects;
create policy "Admins update menu images" on storage.objects
  for update to authenticated using (bucket_id = 'menu-images' and public.is_admin());

drop policy if exists "Admins delete menu images" on storage.objects;
create policy "Admins delete menu images" on storage.objects
  for delete to authenticated using (bucket_id = 'menu-images' and public.is_admin());
