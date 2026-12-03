-- Métricas aprobadas para panel de administración: vistas y ventas confirmadas.
-- Ejecutar una vez en Supabase > SQL Editor sobre el esquema ya instalado.

create table if not exists public.product_views (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists product_views_product_created_idx on public.product_views(product_id, created_at desc);
create index if not exists product_views_created_idx on public.product_views(created_at desc);
alter table public.product_views enable row level security;
drop policy if exists "product_views_public_insert_active" on public.product_views;
create policy "product_views_public_insert_active" on public.product_views
  for insert to anon, authenticated with check (
    exists (select 1 from public.products p where p.id = product_id and p.is_active = true)
  );
drop policy if exists "product_views_admin_read" on public.product_views;
create policy "product_views_admin_read" on public.product_views
  for select to authenticated using (true);
drop policy if exists "product_views_admin_delete" on public.product_views;
create policy "product_views_admin_delete" on public.product_views
  for delete to authenticated using (true);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  sold_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now()
);
create index if not exists sales_sold_at_idx on public.sales(sold_at desc);
alter table public.sales enable row level security;
drop policy if exists "sales_admin_all" on public.sales;
create policy "sales_admin_all" on public.sales
  for all to authenticated using (true) with check (true);

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  product_code text,
  quantity integer not null check (quantity between 1 and 1000),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  size text,
  color text
);
create index if not exists sale_items_sale_idx on public.sale_items(sale_id);
create index if not exists sale_items_product_idx on public.sale_items(product_id);
alter table public.sale_items enable row level security;
drop policy if exists "sale_items_admin_all" on public.sale_items;
create policy "sale_items_admin_all" on public.sale_items
  for all to authenticated using (true) with check (true);

-- Data API grants are explicit in current Supabase projects.
grant insert on public.product_views to anon, authenticated;
grant select, delete on public.product_views to authenticated;
grant select, insert, update, delete on public.sales, public.sale_items to authenticated;
