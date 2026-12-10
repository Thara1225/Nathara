create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  product_slug text not null default '',
  image_url text not null,
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  currency text not null check (currency in ('LKR', 'USD')),
  size text not null default '',
  color text not null default '',
  quantity integer not null check (quantity between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cart_items_variant_unique unique (user_id, product_id, size, color)
);

alter table public.cart_items enable row level security;
grant select, insert, update, delete on public.cart_items to authenticated;

drop policy if exists "Customers manage their own cart" on public.cart_items;
create policy "Customers manage their own cart"
  on public.cart_items
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create or replace function public.add_cart_item(
  p_product_id text,
  p_product_name text,
  p_product_slug text,
  p_image_url text,
  p_unit_price numeric,
  p_currency text,
  p_size text,
  p_color text,
  p_quantity integer
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Sign in to add items to your cart.';
  end if;
  if p_quantity < 1 or p_quantity > 10 then
    raise exception 'Quantity must be between 1 and 10.';
  end if;

  insert into public.cart_items (
    user_id, product_id, product_name, product_slug, image_url,
    unit_price, currency, size, color, quantity
  )
  values (
    auth.uid(), p_product_id, p_product_name, p_product_slug, p_image_url,
    p_unit_price, p_currency, coalesce(p_size, ''), coalesce(p_color, ''), p_quantity
  )
  on conflict (user_id, product_id, size, color)
  do update set
    quantity = least(public.cart_items.quantity + excluded.quantity, 10),
    product_name = excluded.product_name,
    product_slug = excluded.product_slug,
    image_url = excluded.image_url,
    unit_price = excluded.unit_price,
    currency = excluded.currency,
    updated_at = now();
end;
$$;

revoke all on function public.add_cart_item(text, text, text, text, numeric, text, text, text, integer) from public, anon;
grant execute on function public.add_cart_item(text, text, text, text, numeric, text, text, text, integer) to authenticated;

create or replace function public.is_nathara_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', false);
$$;

grant execute on function public.is_nathara_admin() to anon, authenticated;

create table if not exists public.products (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(trim(name)) > 0),
  price numeric(10, 2) not null check (price >= 0),
  currency text not null default 'LKR' check (currency = 'LKR'),
  image_urls text[] not null default '{}',
  alt text not null default '',
  sizes text[] not null default '{}',
  colors jsonb not null default '[]' check (jsonb_typeof(colors) = 'array'),
  type text not null default 'Dress',
  fabric text not null default '',
  occasion text not null default '',
  collection text not null default 'casual-frocks',
  description text not null default '',
  badge text not null default 'New arrival',
  featured integer not null default 99 check (featured > 0),
  sold integer not null default 0 check (sold >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_variants (
  product_slug text not null references public.products(slug) on delete cascade,
  size text not null,
  color text not null,
  stock integer not null default 0 check (stock >= 0),
  updated_at timestamptz not null default now(),
  primary key (product_slug, size, color)
);

alter table public.products enable row level security;
alter table public.product_variants enable row level security;

grant select on public.products, public.product_variants to anon, authenticated;
grant insert, update, delete on public.products, public.product_variants to authenticated;

drop policy if exists "Anyone can view active products and admins can view all" on public.products;
create policy "Anyone can view active products and admins can view all"
  on public.products
  for select
  using (active or public.is_nathara_admin());

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
  on public.products
  for all
  to authenticated
  using (public.is_nathara_admin())
  with check (public.is_nathara_admin());

drop policy if exists "Anyone can view variants of active products and admins can view all" on public.product_variants;
create policy "Anyone can view variants of active products and admins can view all"
  on public.product_variants
  for select
  using (
    public.is_nathara_admin()
    or exists (
      select 1
      from public.products
      where products.slug = product_variants.product_slug
        and products.active
    )
  );

drop policy if exists "Admins manage product variants" on public.product_variants;
create policy "Admins manage product variants"
  on public.product_variants
  for all
  to authenticated
  using (public.is_nathara_admin())
  with check (public.is_nathara_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view Nathara product images" on storage.objects;
create policy "Public can view Nathara product images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'product-images');

drop policy if exists "Admins upload Nathara product images" on storage.objects;
create policy "Admins upload Nathara product images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images' and public.is_nathara_admin());

drop policy if exists "Admins update Nathara product images" on storage.objects;
create policy "Admins update Nathara product images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images' and public.is_nathara_admin())
  with check (bucket_id = 'product-images' and public.is_nathara_admin());

drop policy if exists "Admins delete Nathara product images" on storage.objects;
create policy "Admins delete Nathara product images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images' and public.is_nathara_admin());
