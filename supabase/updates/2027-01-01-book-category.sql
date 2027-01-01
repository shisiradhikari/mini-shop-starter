-- Adds a category to every book. Run once in the Supabase SQL Editor.
-- New shops do not need this: schemas/main_tables.sql already has the column.
-- Keep the list the same as src/features/catalog/types.ts.
begin;

alter table public.products
  add column category text not null default 'other'
  check (category in ('novel', 'stories', 'poetry', 'history', 'children', 'study', 'other'));

-- The starter books.
update public.products set category = 'novel' where name in ('Palpasa Café', 'Karnali Blues');
update public.products set category = 'poetry' where name = 'Muna Madan';

commit;
