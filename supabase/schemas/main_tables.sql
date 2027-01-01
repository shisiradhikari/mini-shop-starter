-- The four main tables from docs/ARCHITECTURE.md.
-- Money is whole paisa. 100 paisa = NPR 1.

-- Helper functions live here. The Data API does not expose this schema.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- 1. Tables -----------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  display_name text check (char_length(display_name) between 1 and 50)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  name_ne text not null default '',
  author text not null check (char_length(author) between 1 and 200),
  category text not null default 'other'
    check (category in ('novel', 'stories', 'poetry', 'history', 'children', 'study', 'other')),
  description text not null default '',
  price_paisa integer not null check (price_paisa > 0),
  stock integer not null default 0 check (stock >= 0),
  image_path text,
  active boolean not null default true,
  can_rent boolean not null default false,
  can_read_online boolean not null default false,
  trending boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete restrict,
  total_paisa integer not null check (total_paisa > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  -- Khalti supplies these two. They stay empty until then.
  pidx text unique,
  transaction_id text unique,
  created_at timestamptz not null default now(),
  -- Needed only when the order has a bought book.
  delivery_name text,
  phone text,
  district text,
  address text,
  -- An order cannot be paid without its payment IDs.
  check (status <> 'paid' or (pidx is not null and transaction_id is not null))
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  -- Copies from the time of purchase, so old receipts never change.
  product_name text not null,
  unit_price_paisa integer not null check (unit_price_paisa > 0),
  quantity integer not null check (quantity > 0),
  kind text not null check (kind in ('buy', 'rent', 'online')),
  deposit_paisa integer not null default 0 check (deposit_paisa >= 0),
  check (kind = 'buy' or quantity = 1),
  check (kind = 'rent' or deposit_paisa = 0),
  unique (order_id, product_id, kind)
);

create index orders_user_id_created_at_idx on public.orders (user_id, created_at desc);
create index order_items_product_id_idx on public.order_items (product_id);

-- 2. Helper functions -------------------------------------------------------

-- True only when the person asking is an admin.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- Give every new account a customer profile.
-- It ignores anything the person sent, so nobody can sign up as an admin.
create function private.create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;
revoke all on function private.create_profile() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.create_profile();

-- 3. Who can use each table -------------------------------------------------

revoke all on public.profiles, public.products, public.orders, public.order_items
  from anon, authenticated;

grant select on public.products to anon, authenticated;
grant insert, update on public.products to authenticated; -- the rules below allow admins only
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated; -- never role
grant select on public.orders, public.order_items to authenticated;

-- Trusted server code only. Its key must never reach the browser.
grant select on public.profiles to service_role;
grant select, update on public.products to service_role;
grant select, insert, update on public.orders, public.order_items to service_role;

-- 4. Which rows each person can use (Row Level Security) --------------------

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Visitors can read active products"
  on public.products for select to anon
  using (active);

create policy "Users can read active products and admins can read all"
  on public.products for select to authenticated
  using (active or (select private.is_admin()));

create policy "Admins can add products"
  on public.products for insert to authenticated
  with check ((select private.is_admin()));

create policy "Admins can edit products"
  on public.products for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can change their own display name"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Customers can read their own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Customers can read items in their own orders"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = (select auth.uid())
    )
  );
