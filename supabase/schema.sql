-- =====================================================
-- Tienda de ropa de mujer - Esquema inicial (Supabase)
-- Ejecutar en: Supabase > SQL Editor > New query > Run
-- =====================================================

-- ---------- Función para actualizar updated_at ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Categorías ----------
create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------- Productos ----------
create table public.products (
  id            uuid primary key default gen_random_uuid(),
  code          text unique,                       -- código interno, ej: BLU-001
  name          text not null,
  slug          text not null unique,
  description   text,
  price         numeric(10,2) not null check (price >= 0),
  category_id   uuid references public.categories(id) on delete set null,
  is_active     boolean not null default true,     -- visible en la tienda
  is_available  boolean not null default true,     -- false = "Agotado"
  is_featured   boolean not null default false,    -- destacado en el inicio
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

create index products_category_idx on public.products(category_id);
create index products_active_idx   on public.products(is_active, is_available);

-- ---------- Fotos del producto ----------
create table public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  path        text not null,                       -- ruta dentro del bucket
  sort_order  int  not null default 0,
  is_cover    boolean not null default false,
  created_at  timestamptz not null default now()
);

create index product_images_product_idx on public.product_images(product_id);

-- ---------- Tallas y colores ----------
create table public.product_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  size        text not null,                       -- XS, S, M, L, XL, Única...
  color       text,
  in_stock    boolean not null default true,
  created_at  timestamptz not null default now()
);

create index product_variants_product_idx on public.product_variants(product_id);

-- ---------- Clics al botón de WhatsApp (analítica simple) ----------
create table public.whatsapp_clicks (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid references public.products(id) on delete set null,
  size        text,
  quantity    int  not null default 1,
  source      text not null default 'product' check (source in ('product', 'cart')),
  created_at  timestamptz not null default now()
);

-- ---------- Configuración de la tienda (una sola fila) ----------
create table public.site_settings (
  id                int primary key default 1 check (id = 1),
  store_name        text not null default 'Mi Tienda',
  whatsapp_number   text not null default '503XXXXXXXX',  -- con código de país, sin + ni espacios
  message_template  text not null default 'Hola, me interesa este producto:',
  updated_at        timestamptz not null default now()
);

insert into public.site_settings (id) values (1) on conflict do nothing;

-- =====================================================
-- SEGURIDAD (Row Level Security)
-- Público: solo lectura de lo activo.
-- Autenticado (admin): todo. Recuerda DESACTIVAR el registro
-- público en Supabase > Authentication > Sign In / Providers.
-- =====================================================

alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.product_images   enable row level security;
alter table public.product_variants enable row level security;
alter table public.whatsapp_clicks  enable row level security;
alter table public.site_settings    enable row level security;

-- Categorías
create policy "categories_public_read" on public.categories
  for select to anon, authenticated using (is_active = true);
create policy "categories_admin_all" on public.categories
  for all to authenticated using (true) with check (true);

-- Productos
create policy "products_public_read" on public.products
  for select to anon, authenticated using (is_active = true);
create policy "products_admin_all" on public.products
  for all to authenticated using (true) with check (true);

-- Fotos (solo de productos activos)
create policy "images_public_read" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p
                 where p.id = product_id and p.is_active = true));
create policy "images_admin_all" on public.product_images
  for all to authenticated using (true) with check (true);

-- Variantes (solo de productos activos)
create policy "variants_public_read" on public.product_variants
  for select to anon, authenticated
  using (exists (select 1 from public.products p
                 where p.id = product_id and p.is_active = true));
create policy "variants_admin_all" on public.product_variants
  for all to authenticated using (true) with check (true);

-- Clics a WhatsApp: cualquiera puede registrar, solo admin puede ver
create policy "clicks_public_insert" on public.whatsapp_clicks
  for insert to anon, authenticated with check (true);
create policy "clicks_admin_read" on public.whatsapp_clicks
  for select to authenticated using (true);

-- Configuración
create policy "settings_public_read" on public.site_settings
  for select to anon, authenticated using (true);
create policy "settings_admin_update" on public.site_settings
  for update to authenticated using (true) with check (true);

-- =====================================================
-- STORAGE: bucket público para las fotos
-- =====================================================

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product_images_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'product-images');

create policy "product_images_admin_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images');

create policy "product_images_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images');

create policy "product_images_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images');
