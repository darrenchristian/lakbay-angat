-- =============================================================================
-- Lakbay Angat CMS — Production Postgres + Supabase Schema & Two-Tier RLS
-- =============================================================================
-- Roles:
--   • anon               → Read published content + public site settings & officials
--   • authenticated      → Must exist in public.staff_profiles with role 'editor' or 'admin'
--       - editor         → Read all rows (incl. drafts); INSERT/UPDATE rows strictly as status='draft'
--       - admin          → Full CRUD, publish/unpublish, and manage site_settings & officials
--
-- Security notes:
--   • Authorization uses public.staff_profiles via unexposed private.current_staff_role()
--     (NEVER user_metadata, NEVER deprecated auth.role()).
--   • RLS is enabled on every table in the exposed public schema.
-- =============================================================================

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- 1. Staff Profiles (Two-Tier Role Registry)
create table if not exists public.staff_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('admin', 'editor')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.staff_profiles enable row level security;

-- Helper function inside unexposed private schema (SECURITY DEFINER safe lookup)
create or replace function private.current_staff_role()
returns text
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select sp.role
  from public.staff_profiles sp
  where sp.user_id = (select auth.uid())
  limit 1;
$$;

revoke all on function private.current_staff_role() from public;
grant execute on function private.current_staff_role() to authenticated;

-- Automatic updated_at trigger
create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create policy "Staff can read own profile; admins read all"
  on public.staff_profiles for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or private.current_staff_role() = 'admin'
  );

create policy "Admins manage staff profiles"
  on public.staff_profiles for all
  to authenticated
  using (private.current_staff_role() = 'admin')
  with check (private.current_staff_role() = 'admin');

-- 2. Singleton Site Settings (Theme, Logos, Hero, Video Trim/Audio, Footer, Visibility)
create table if not exists public.site_settings (
  id text primary key default 'default' check (id = 'default'),
  payload jsonb not null,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create trigger trg_site_settings_updated
  before update on public.site_settings
  for each row execute function private.touch_updated_at();

create policy "Public can read site settings"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "Admins can insert site settings"
  on public.site_settings for insert
  to authenticated
  with check (private.current_staff_role() = 'admin');

create policy "Admins can update site settings"
  on public.site_settings for update
  to authenticated
  using (private.current_staff_role() = 'admin')
  with check (private.current_staff_role() = 'admin');

-- 3. CMS JSONB Snapshot / State Tables (1:1 with Lakbay Angat Domain Entities)
create table if not exists public.destinations (
  id text primary key,
  slug text not null unique,
  category_slug text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  payload jsonb not null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_destinations_status on public.destinations(status, sort_order);
alter table public.destinations enable row level security;

create trigger trg_destinations_updated
  before update on public.destinations
  for each row execute function private.touch_updated_at();

create policy "Public reads published destinations"
  on public.destinations for select
  to anon
  using (status = 'published');

create policy "Staff reads all destinations"
  on public.destinations for select
  to authenticated
  using (
    status = 'published'
    or private.current_staff_role() in ('admin', 'editor')
  );

create policy "Editors insert drafts; admins insert any"
  on public.destinations for insert
  to authenticated
  with check (
    private.current_staff_role() = 'admin'
    or (private.current_staff_role() = 'editor' and status = 'draft')
  );

create policy "Editors update drafts only; admins update any"
  on public.destinations for update
  to authenticated
  using (
    private.current_staff_role() = 'admin'
    or (private.current_staff_role() = 'editor' and status = 'draft')
  )
  with check (
    private.current_staff_role() = 'admin'
    or (private.current_staff_role() = 'editor' and status = 'draft')
  );

create policy "Admins delete destinations"
  on public.destinations for delete
  to authenticated
  using (private.current_staff_role() = 'admin');

-- Helper macro pattern repeated explicitly for announcements, local_products, featured_banners, featured_videos, featured_images
create table if not exists public.announcements (
  id text primary key,
  status text not null default 'draft' check (status in ('draft', 'published')),
  pinned boolean not null default false,
  sort_order integer not null default 0,
  payload jsonb not null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_announcements_status on public.announcements(status, pinned desc, sort_order);
alter table public.announcements enable row level security;

create trigger trg_announcements_updated
  before update on public.announcements
  for each row execute function private.touch_updated_at();

create policy "Public reads published announcements"
  on public.announcements for select to anon using (status = 'published');
create policy "Staff reads all announcements"
  on public.announcements for select to authenticated
  using (status = 'published' or private.current_staff_role() in ('admin', 'editor'));
create policy "Editors insert draft announcements; admins any"
  on public.announcements for insert to authenticated
  with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Editors update draft announcements; admins any"
  on public.announcements for update to authenticated
  using (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'))
  with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Admins delete announcements"
  on public.announcements for delete to authenticated using (private.current_staff_role() = 'admin');

create table if not exists public.local_products (
  id text primary key,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  payload jsonb not null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_local_products_status on public.local_products(status, sort_order);
alter table public.local_products enable row level security;

create trigger trg_local_products_updated
  before update on public.local_products
  for each row execute function private.touch_updated_at();

create policy "Public reads published products"
  on public.local_products for select to anon using (status = 'published');
create policy "Staff reads all products"
  on public.local_products for select to authenticated
  using (status = 'published' or private.current_staff_role() in ('admin', 'editor'));
create policy "Editors insert draft products; admins any"
  on public.local_products for insert to authenticated
  with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Editors update draft products; admins any"
  on public.local_products for update to authenticated
  using (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'))
  with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Admins delete products"
  on public.local_products for delete to authenticated using (private.current_staff_role() = 'admin');

create table if not exists public.featured_banners (
  id text primary key,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.featured_banners enable row level security;
create trigger trg_featured_banners_updated before update on public.featured_banners for each row execute function private.touch_updated_at();
create policy "Public reads published banners" on public.featured_banners for select to anon using (status = 'published');
create policy "Staff reads all banners" on public.featured_banners for select to authenticated using (status = 'published' or private.current_staff_role() in ('admin', 'editor'));
create policy "Editors insert draft banners; admins any" on public.featured_banners for insert to authenticated with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Editors update draft banners; admins any" on public.featured_banners for update to authenticated using (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft')) with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Admins delete banners" on public.featured_banners for delete to authenticated using (private.current_staff_role() = 'admin');

create table if not exists public.featured_videos (
  id text primary key,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.featured_videos enable row level security;
create trigger trg_featured_videos_updated before update on public.featured_videos for each row execute function private.touch_updated_at();
create policy "Public reads published videos" on public.featured_videos for select to anon using (status = 'published');
create policy "Staff reads all videos" on public.featured_videos for select to authenticated using (status = 'published' or private.current_staff_role() in ('admin', 'editor'));
create policy "Editors insert draft videos; admins any" on public.featured_videos for insert to authenticated with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Editors update draft videos; admins any" on public.featured_videos for update to authenticated using (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft')) with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Admins delete videos" on public.featured_videos for delete to authenticated using (private.current_staff_role() = 'admin');

create table if not exists public.featured_images (
  id text primary key,
  status text not null default 'draft' check (status in ('draft', 'published')),
  sort_order integer not null default 0,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.featured_images enable row level security;
create trigger trg_featured_images_updated before update on public.featured_images for each row execute function private.touch_updated_at();
create policy "Public reads published images" on public.featured_images for select to anon using (status = 'published');
create policy "Staff reads all images" on public.featured_images for select to authenticated using (status = 'published' or private.current_staff_role() in ('admin', 'editor'));
create policy "Editors insert draft images; admins any" on public.featured_images for insert to authenticated with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Editors update draft images; admins any" on public.featured_images for update to authenticated using (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft')) with check (private.current_staff_role() = 'admin' or (private.current_staff_role() = 'editor' and status = 'draft'));
create policy "Admins delete images" on public.featured_images for delete to authenticated using (private.current_staff_role() = 'admin');

-- 4. Municipal Officials (Admin-Managed Cardboard Cutouts)
create table if not exists public.municipal_officials (
  id text primary key,
  sort_order integer not null default 0,
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.municipal_officials enable row level security;
create trigger trg_officials_updated before update on public.municipal_officials for each row execute function private.touch_updated_at();
create policy "Public reads municipal officials" on public.municipal_officials for select to anon, authenticated using (true);
create policy "Admins manage municipal officials" on public.municipal_officials for all to authenticated using (private.current_staff_role() = 'admin') with check (private.current_staff_role() = 'admin');

-- Explicit grants for Data API exposure
grant select on public.site_settings, public.destinations, public.announcements, public.local_products, public.featured_banners, public.featured_videos, public.featured_images, public.municipal_officials to anon;
grant select, insert, update, delete on public.staff_profiles, public.site_settings, public.destinations, public.announcements, public.local_products, public.featured_banners, public.featured_videos, public.featured_images, public.municipal_officials to authenticated;

-- 5. Supabase Storage Bucket for Uploaded Photos, Cutouts, Logos & Videos
insert into storage.buckets (id, name, public)
values ('lakbay-media', 'lakbay-media', true)
on conflict (id) do nothing;

create policy "Public read lakbay-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'lakbay-media');

create policy "Staff upload lakbay-media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'lakbay-media' and private.current_staff_role() in ('admin', 'editor'));

create policy "Staff update lakbay-media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'lakbay-media' and private.current_staff_role() in ('admin', 'editor'))
  with check (bucket_id = 'lakbay-media' and private.current_staff_role() in ('admin', 'editor'));

create policy "Admins delete lakbay-media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'lakbay-media' and private.current_staff_role() = 'admin');

-- 6. V9 Custom Roles & Visitor Analytics Reference Tables (full policies in migrations/20261227064509_v9_rbac_analytics_cutouts.sql)
create table if not exists public.staff_roles (
  id text primary key,
  name text not null,
  description text not null default '',
  permissions text[] not null default '{}',
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.staff_roles enable row level security;

create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  session_id text not null,
  device_type text not null check (device_type in ('mobile', 'desktop')),
  referrer_host text not null default '',
  visited_at timestamptz not null default now()
);
alter table public.page_views enable row level security;
