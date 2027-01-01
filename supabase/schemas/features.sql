-- Rentals, reviews, playlists, online reading and dashboard numbers.
-- Run once, after main_tables.sql, seed.sql and storage.sql.

-- 1. Tables -----------------------------------------------------------------

create table public.rentals (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null unique references public.order_items (id) on delete restrict,
  user_id uuid not null references public.profiles (id) on delete restrict,
  product_id uuid not null references public.products (id) on delete restrict,
  book_name text not null,
  deposit_paisa integer not null check (deposit_paisa >= 0),
  picked_up_at timestamptz,
  returned_at timestamptz,
  late_fee_paisa integer not null default 0 check (late_fee_paisa between 0 and deposit_paisa),
  created_at timestamptz not null default now(),
  check (returned_at is null or picked_up_at is not null)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  reader_name text not null default 'Reader',
  kind text not null default 'buy' check (kind in ('buy', 'rent', 'online')),
  stars smallint not null check (stars between 1 and 5),
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create table public.review_reports (
  review_id uuid not null references public.reviews (id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (review_id, user_id)
);

-- Each reader has one playlist. It starts private.
create table public.playlists (
  user_id uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  reader_name text not null default 'Reader',
  is_shared boolean not null default false
);

create table public.playlist_items (
  user_id uuid not null default auth.uid() references public.playlists (user_id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- Add text only when you have permission to publish it.
create table public.book_pages (
  product_id uuid not null references public.products (id) on delete cascade,
  page_number integer not null check (page_number > 0),
  body text not null,
  primary key (product_id, page_number)
);

-- A random session number, never a name, email or address.
create table public.shop_events (
  id bigint generated always as identity primary key,
  session_id uuid not null,
  kind text not null check (kind in ('visit', 'cart')),
  product_id uuid references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  check ((kind = 'cart') = (product_id is not null))
);

create index rentals_user_id_idx on public.rentals (user_id);
create index rentals_product_id_idx on public.rentals (product_id);
create index reviews_user_id_idx on public.reviews (user_id);
create index review_reports_user_id_idx on public.review_reports (user_id);
create index playlist_items_product_id_idx on public.playlist_items (product_id);
create index shop_events_created_at_idx on public.shop_events (created_at);
create index shop_events_product_id_idx on public.shop_events (product_id);
create index orders_created_at_idx on public.orders (created_at);

-- 2. Automatic steps --------------------------------------------------------

-- When trusted code marks an order paid, add a rental for each rented book.
create function private.create_rentals()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.rentals (order_item_id, user_id, product_id, book_name, deposit_paisa)
  select item.id, new.user_id, item.product_id, item.product_name, item.deposit_paisa
  from public.order_items as item
  where item.order_id = new.id and item.kind = 'rent'
  on conflict (order_item_id) do nothing;
  return new;
end;
$$;

create trigger on_order_paid
  after update of status on public.orders
  for each row when (new.status = 'paid' and old.status <> 'paid')
  execute function private.create_rentals();

-- The database sets the dates and the late fee, so the browser cannot choose them.
create function private.move_rental()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  days_late integer;
begin
  if old.returned_at is not null then
    raise exception 'This book is already returned.';
  end if;
  if old.picked_up_at is null then
    if new.picked_up_at is null or new.returned_at is not null then
      raise exception 'Mark the book as picked up first.';
    end if;
    new.picked_up_at := now();
  else
    new.picked_up_at := old.picked_up_at;
    if new.returned_at is null then
      raise exception 'Only a return can follow a pickup.';
    end if;
    new.returned_at := now();
    days_late := (now() at time zone 'Asia/Kathmandu')::date
      - (old.picked_up_at at time zone 'Asia/Kathmandu')::date - 14;
    new.late_fee_paisa := least(greatest(days_late, 0) * 1000, old.deposit_paisa);
    update public.products set stock = stock + 1 where id = old.product_id;
  end if;
  return new;
end;
$$;

create trigger before_rental_moves
  before update on public.rentals
  for each row execute function private.move_rental();

-- Fill in the name and how the reader got the book. Only an admin can hide a review.
create function private.check_review()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.reader_name := coalesce(
      (select display_name from public.profiles where id = new.user_id), 'Reader');
    new.kind := coalesce((
      select item.kind
      from public.order_items as item
      join public.orders on orders.id = item.order_id
      where orders.user_id = new.user_id and orders.status = 'paid'
        and item.product_id = new.product_id
      order by orders.created_at limit 1), 'buy');
  elsif new.hidden is distinct from old.hidden and not private.is_admin() then
    raise exception 'Only the shop owner can hide or show a review.';
  elsif (new.stars, new.body) is distinct from (old.stars, old.body)
    and old.user_id is distinct from auth.uid() then
    raise exception 'You can change only your own review.';
  end if;
  return new;
end;
$$;

create trigger before_review_saved
  before insert or update of stars, body, hidden on public.reviews
  for each row execute function private.check_review();

create function private.name_playlist()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  new.reader_name := coalesce(
    (select display_name from public.profiles where id = new.user_id), 'Reader');
  return new;
end;
$$;

create trigger before_playlist_added
  before insert on public.playlists
  for each row execute function private.name_playlist();

-- When a reader changes their name, change it on their reviews and playlist too.
create function private.copy_display_name()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  update public.reviews set reader_name = coalesce(new.display_name, 'Reader') where user_id = new.id;
  update public.playlists set reader_name = coalesce(new.display_name, 'Reader') where user_id = new.id;
  return new;
end;
$$;

create trigger on_display_name_changed
  after update of display_name on public.profiles
  for each row execute function private.copy_display_name();

revoke all on function private.create_rentals(), private.move_rental(), private.check_review(),
  private.name_playlist(), private.copy_display_name() from public;

-- 3. Who can use each table -------------------------------------------------

revoke all on public.rentals, public.reviews, public.review_reports, public.playlists,
  public.playlist_items, public.book_pages, public.shop_events from anon, authenticated;

grant select on public.rentals to authenticated;
grant update (picked_up_at, returned_at) on public.rentals to authenticated; -- admins only, below
grant select on public.reviews to anon, authenticated;
grant insert (product_id, stars, body), update (stars, body, hidden) on public.reviews to authenticated;
grant select, insert (review_id) on public.review_reports to authenticated;
grant select on public.playlists, public.playlist_items to anon, authenticated;
grant insert (is_shared), update (is_shared) on public.playlists to authenticated;
grant insert (product_id), delete on public.playlist_items to authenticated;
grant select, insert, update, delete on public.book_pages to authenticated; -- writing: admins only, below
grant insert (session_id, kind, product_id) on public.shop_events to anon, authenticated;
grant select on public.shop_events to authenticated; -- admins only, below

-- 4. Which rows each person can use -----------------------------------------

alter table public.rentals enable row level security;
alter table public.reviews enable row level security;
alter table public.review_reports enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_items enable row level security;
alter table public.book_pages enable row level security;
alter table public.shop_events enable row level security;

create policy "Admins can read all profiles" on public.profiles for select to authenticated
  using ((select private.is_admin()));
create policy "Admins can read all orders" on public.orders for select to authenticated
  using ((select private.is_admin()));
create policy "Admins can read all order items" on public.order_items for select to authenticated
  using ((select private.is_admin()));

create policy "Readers see their own rentals and admins see all" on public.rentals for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));
create policy "Admins can move rentals" on public.rentals for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy "Visitors can read shown reviews" on public.reviews for select to anon
  using (not hidden);
create policy "Readers see shown reviews and their own, admins see all" on public.reviews for select to authenticated
  using (not hidden or (select auth.uid()) = user_id or (select private.is_admin()));
create policy "Readers can review a book they paid for" on public.reviews for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.order_items as item
      join public.orders on orders.id = item.order_id
      where orders.user_id = (select auth.uid()) and orders.status = 'paid'
        and item.product_id = reviews.product_id
    )
  );
create policy "Readers can edit their review and admins can hide" on public.reviews for update to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()))
  with check ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "Readers can report a review" on public.review_reports for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Readers see their own reports and admins see all" on public.review_reports for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "Anyone can see shared playlists" on public.playlists for select to anon, authenticated
  using (is_shared or (select auth.uid()) = user_id);
create policy "Readers can start their playlist" on public.playlists for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Readers can share their playlist" on public.playlists for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Anyone can see books in shared playlists" on public.playlist_items for select to anon, authenticated
  using (
    (select auth.uid()) = user_id
    or exists (select 1 from public.playlists where playlists.user_id = playlist_items.user_id and is_shared)
  );
create policy "Readers can save books" on public.playlist_items for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Readers can remove books" on public.playlist_items for delete to authenticated
  using ((select auth.uid()) = user_id);

create policy "Readers can read online books they paid for" on public.book_pages for select to authenticated
  using (
    (select private.is_admin())
    or exists (
      select 1 from public.order_items as item
      join public.orders on orders.id = item.order_id
      where orders.user_id = (select auth.uid()) and orders.status = 'paid'
        and item.kind = 'online' and item.product_id = book_pages.product_id
    )
  );
create policy "Admins can add pages" on public.book_pages for insert to authenticated
  with check ((select private.is_admin()));
create policy "Admins can edit pages" on public.book_pages for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins can delete pages" on public.book_pages for delete to authenticated
  using ((select private.is_admin()));

create policy "Anyone can add a shop event" on public.shop_events for insert to anon, authenticated
  with check (true);
create policy "Admins can read shop events" on public.shop_events for select to authenticated
  using ((select private.is_admin()));

-- 5. Dashboard totals -------------------------------------------------------

-- Runs with the caller's own access, and stops unless the caller is an admin.
create function public.dashboard_stats(period text)
returns jsonb language plpgsql stable security invoker set search_path = ''
as $$
declare
  today date := (now() at time zone 'Asia/Kathmandu')::date;
  first_day date;   -- start of the period for the totals
  chart_day date;   -- start of the graphs
  step interval := case when period = 'year' then interval '1 month' else interval '1 day' end;
  unit text := case when period = 'year' then 'month' else 'day' end;
  result jsonb;
begin
  if not private.is_admin() then
    raise exception 'Only the shop owner can see these numbers.' using errcode = '42501';
  end if;
  if period not in ('today', 'month', 'year') then
    raise exception 'Unknown period.';
  end if;
  first_day := case period when 'today' then today else date_trunc(period, today)::date end;
  chart_day := case period when 'today' then today - 6 else first_day end;

  with events as (
    select session_id, kind, product_id, (created_at at time zone 'Asia/Kathmandu') as at
    from public.shop_events
    where created_at >= (chart_day::timestamp at time zone 'Asia/Kathmandu')
  ), items as (
    select o.id as order_id, item.kind, item.unit_price_paisa::bigint * item.quantity as paid,
      item.deposit_paisa::bigint as deposit, (o.created_at at time zone 'Asia/Kathmandu') as at
    from public.orders as o
    join public.order_items as item on item.order_id = o.id
    where o.status = 'paid'
      and o.created_at >= (chart_day::timestamp at time zone 'Asia/Kathmandu')
  ), slots as (
    select slot from generate_series(chart_day::timestamp, today::timestamp, step) as slot
  )
  select jsonb_build_object(
    'now', (select count(distinct session_id) from public.shop_events
            where created_at > now() - interval '5 minutes'),
    'visitors', (select count(distinct session_id) from events where at >= first_day),
    'carts', (select count(*) from events where kind = 'cart' and at >= first_day),
    'orders', (select count(distinct order_id) from items where at >= first_day),
    'buy_paisa', (select coalesce(sum(paid), 0) from items where kind = 'buy' and at >= first_day),
    'rent_paisa', (select coalesce(sum(paid), 0) from items where kind = 'rent' and at >= first_day),
    'online_paisa', (select coalesce(sum(paid), 0) from items where kind = 'online' and at >= first_day),
    'deposits_paisa', (select coalesce(sum(deposit), 0) from items where at >= first_day),
    'points', (select jsonb_agg(jsonb_build_object(
        'day', to_char(slot, 'YYYY-MM-DD'),
        'visitors', (select count(distinct session_id) from events where date_trunc(unit, at) = slot),
        'sales_paisa', (select coalesce(sum(paid), 0) from items where date_trunc(unit, at) = slot)
      ) order by slot) from slots),
    'most_added', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'count', added)), '[]'::jsonb)
      from (
        select products.name, count(*) as added
        from events join public.products on products.id = events.product_id
        where events.at >= first_day
        group by products.id, products.name order by added desc, products.name limit 5
      ) as top)
  ) into result;
  return result;
end;
$$;
revoke all on function public.dashboard_stats(text) from public, anon;
grant execute on function public.dashboard_stats(text) to authenticated;
