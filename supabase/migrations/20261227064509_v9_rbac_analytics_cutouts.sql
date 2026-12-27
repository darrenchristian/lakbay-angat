-- =============================================================================
-- Lakbay Angat V9 — Granular Custom Roles & Permissions, Visitor Analytics,
-- Unlimited Cutouts & Zero-Warning RLS Policies
-- =============================================================================

-- 1. Custom Roles & Permissions Registry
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

create trigger trg_staff_roles_updated
  before update on public.staff_roles
  for each row execute function private.touch_updated_at();

insert into public.staff_roles (id, name, description, permissions, is_system)
values
  (
    'admin',
    'Administrator',
    'Full access to publish content, customize website design, and manage staff accounts & roles.',
    array[
      'manage_destinations',
      'manage_announcements',
      'manage_products',
      'manage_media',
      'publish_content',
      'manage_hero_video',
      'manage_cutouts',
      'manage_theme_footer',
      'manage_users_roles'
    ],
    true
  ),
  (
    'editor',
    'Content Editor',
    'Can create and edit drafts for Destinations, Announcements, Local Products, and Featured Media.',
    array[
      'manage_destinations',
      'manage_announcements',
      'manage_products',
      'manage_media'
    ],
    true
  )
on conflict (id) do update
  set permissions = excluded.permissions,
      is_system = excluded.is_system;

-- 2. Migrate staff_profiles.role from rigid 2-role CHECK to staff_roles FK
alter table public.staff_profiles
  drop constraint if exists staff_profiles_role_check;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'staff_profiles_role_fkey'
  ) then
    alter table public.staff_profiles
      add constraint staff_profiles_role_fkey
      foreign key (role) references public.staff_roles(id)
      on update cascade;
  end if;
end;
$$;

create index if not exists idx_staff_profiles_role on public.staff_profiles(role);

-- 3. Granular Permission Lookup Helpers in Unexposed private Schema
create or replace function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.staff_profiles sp
    where sp.user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_staff() from public;
grant execute on function private.is_staff() to authenticated;

create or replace function private.staff_has_permission(perm text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.staff_profiles sp
    join public.staff_roles sr on sr.id = sp.role
    where sp.user_id = (select auth.uid())
      and (sp.role = 'admin' or perm = any(sr.permissions))
  );
$$;

revoke all on function private.staff_has_permission(text) from public;
grant execute on function private.staff_has_permission(text) to authenticated;

-- 4. RLS Policies for staff_roles & staff_profiles (Zero overlapping permissive SELECTs)
create policy "Staff reads roles"
  on public.staff_roles for select
  to authenticated
  using (private.is_staff());

create policy "User managers insert roles"
  on public.staff_roles for insert
  to authenticated
  with check (private.staff_has_permission('manage_users_roles'));

create policy "User managers update roles"
  on public.staff_roles for update
  to authenticated
  using (private.staff_has_permission('manage_users_roles'))
  with check (private.staff_has_permission('manage_users_roles'));

create policy "User managers delete custom roles"
  on public.staff_roles for delete
  to authenticated
  using (private.staff_has_permission('manage_users_roles') and not is_system);

drop policy if exists "Staff can read own profile; admins read all" on public.staff_profiles;
drop policy if exists "Admins manage staff profiles" on public.staff_profiles;

create policy "Staff reads own profile or user managers read all"
  on public.staff_profiles for select
  to authenticated
  using (
    (select auth.uid()) = user_id
    or private.staff_has_permission('manage_users_roles')
  );

create policy "User managers insert staff profiles"
  on public.staff_profiles for insert
  to authenticated
  with check (private.staff_has_permission('manage_users_roles'));

create policy "User managers update staff profiles"
  on public.staff_profiles for update
  to authenticated
  using (private.staff_has_permission('manage_users_roles'))
  with check (private.staff_has_permission('manage_users_roles'));

create policy "User managers delete staff profiles"
  on public.staff_profiles for delete
  to authenticated
  using (private.staff_has_permission('manage_users_roles'));

-- 5. Granular RLS Policies on site_settings & municipal_officials (Zero overlapping SELECTs)
drop policy if exists "Admins can insert site settings" on public.site_settings;
drop policy if exists "Admins can update site settings" on public.site_settings;

create policy "Authorized staff insert site settings"
  on public.site_settings for insert
  to authenticated
  with check (
    private.staff_has_permission('manage_hero_video')
    or private.staff_has_permission('manage_theme_footer')
    or private.staff_has_permission('manage_cutouts')
  );

create policy "Authorized staff update site settings"
  on public.site_settings for update
  to authenticated
  using (
    private.staff_has_permission('manage_hero_video')
    or private.staff_has_permission('manage_theme_footer')
    or private.staff_has_permission('manage_cutouts')
  )
  with check (
    private.staff_has_permission('manage_hero_video')
    or private.staff_has_permission('manage_theme_footer')
    or private.staff_has_permission('manage_cutouts')
  );

drop policy if exists "Admins manage municipal officials" on public.municipal_officials;

create policy "Cutout managers insert officials"
  on public.municipal_officials for insert
  to authenticated
  with check (private.staff_has_permission('manage_cutouts'));

create policy "Cutout managers update officials"
  on public.municipal_officials for update
  to authenticated
  using (private.staff_has_permission('manage_cutouts'))
  with check (private.staff_has_permission('manage_cutouts'));

create policy "Cutout managers delete officials"
  on public.municipal_officials for delete
  to authenticated
  using (private.staff_has_permission('manage_cutouts'));

-- 6. Granular Content Table Policies (Destinations, Announcements, Products, Featured Media)
drop policy if exists "Staff reads all destinations" on public.destinations;
drop policy if exists "Editors insert drafts; admins insert any" on public.destinations;
drop policy if exists "Editors update drafts only; admins update any" on public.destinations;
drop policy if exists "Admins delete destinations" on public.destinations;

create policy "Staff reads all destinations"
  on public.destinations for select to authenticated
  using (status = 'published' or private.is_staff());
create policy "Destination managers insert rows"
  on public.destinations for insert to authenticated
  with check (
    private.staff_has_permission('manage_destinations')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Destination managers update rows"
  on public.destinations for update to authenticated
  using (
    private.staff_has_permission('manage_destinations')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  )
  with check (
    private.staff_has_permission('manage_destinations')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Publishers delete destinations"
  on public.destinations for delete to authenticated
  using (
    private.staff_has_permission('manage_destinations')
    and private.staff_has_permission('publish_content')
  );

drop policy if exists "Staff reads all announcements" on public.announcements;
drop policy if exists "Editors insert draft announcements; admins any" on public.announcements;
drop policy if exists "Editors update draft announcements; admins any" on public.announcements;
drop policy if exists "Admins delete announcements" on public.announcements;

create policy "Staff reads all announcements"
  on public.announcements for select to authenticated
  using (status = 'published' or private.is_staff());
create policy "Announcement managers insert rows"
  on public.announcements for insert to authenticated
  with check (
    private.staff_has_permission('manage_announcements')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Announcement managers update rows"
  on public.announcements for update to authenticated
  using (
    private.staff_has_permission('manage_announcements')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  )
  with check (
    private.staff_has_permission('manage_announcements')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Publishers delete announcements"
  on public.announcements for delete to authenticated
  using (
    private.staff_has_permission('manage_announcements')
    and private.staff_has_permission('publish_content')
  );

drop policy if exists "Staff reads all products" on public.local_products;
drop policy if exists "Editors insert draft products; admins any" on public.local_products;
drop policy if exists "Editors update draft products; admins any" on public.local_products;
drop policy if exists "Admins delete products" on public.local_products;

create policy "Staff reads all products"
  on public.local_products for select to authenticated
  using (status = 'published' or private.is_staff());
create policy "Product managers insert rows"
  on public.local_products for insert to authenticated
  with check (
    private.staff_has_permission('manage_products')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Product managers update rows"
  on public.local_products for update to authenticated
  using (
    private.staff_has_permission('manage_products')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  )
  with check (
    private.staff_has_permission('manage_products')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Publishers delete products"
  on public.local_products for delete to authenticated
  using (
    private.staff_has_permission('manage_products')
    and private.staff_has_permission('publish_content')
  );

drop policy if exists "Staff reads all banners" on public.featured_banners;
drop policy if exists "Editors insert draft banners; admins any" on public.featured_banners;
drop policy if exists "Editors update draft banners; admins any" on public.featured_banners;
drop policy if exists "Admins delete banners" on public.featured_banners;

create policy "Staff reads all banners"
  on public.featured_banners for select to authenticated
  using (status = 'published' or private.is_staff());
create policy "Media managers insert banners"
  on public.featured_banners for insert to authenticated
  with check (
    private.staff_has_permission('manage_media')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Media managers update banners"
  on public.featured_banners for update to authenticated
  using (
    private.staff_has_permission('manage_media')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  )
  with check (
    private.staff_has_permission('manage_media')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Publishers delete banners"
  on public.featured_banners for delete to authenticated
  using (
    private.staff_has_permission('manage_media')
    and private.staff_has_permission('publish_content')
  );

drop policy if exists "Staff reads all videos" on public.featured_videos;
drop policy if exists "Editors insert draft videos; admins any" on public.featured_videos;
drop policy if exists "Editors update draft videos; admins any" on public.featured_videos;
drop policy if exists "Admins delete videos" on public.featured_videos;

create policy "Staff reads all videos"
  on public.featured_videos for select to authenticated
  using (status = 'published' or private.is_staff());
create policy "Media managers insert videos"
  on public.featured_videos for insert to authenticated
  with check (
    private.staff_has_permission('manage_media')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Media managers update videos"
  on public.featured_videos for update to authenticated
  using (
    private.staff_has_permission('manage_media')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  )
  with check (
    private.staff_has_permission('manage_media')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Publishers delete videos"
  on public.featured_videos for delete to authenticated
  using (
    private.staff_has_permission('manage_media')
    and private.staff_has_permission('publish_content')
  );

drop policy if exists "Staff reads all images" on public.featured_images;
drop policy if exists "Editors insert draft images; admins any" on public.featured_images;
drop policy if exists "Editors update draft images; admins any" on public.featured_images;
drop policy if exists "Admins delete images" on public.featured_images;

create policy "Staff reads all images"
  on public.featured_images for select to authenticated
  using (status = 'published' or private.is_staff());
create policy "Media managers insert images"
  on public.featured_images for insert to authenticated
  with check (
    private.staff_has_permission('manage_media')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Media managers update images"
  on public.featured_images for update to authenticated
  using (
    private.staff_has_permission('manage_media')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  )
  with check (
    private.staff_has_permission('manage_media')
    and (status = 'draft' or private.staff_has_permission('publish_content'))
  );
create policy "Publishers delete images"
  on public.featured_images for delete to authenticated
  using (
    private.staff_has_permission('manage_media')
    and private.staff_has_permission('publish_content')
  );

-- Storage bucket policies updated for custom roles
drop policy if exists "Staff upload lakbay-media" on storage.objects;
drop policy if exists "Staff update lakbay-media" on storage.objects;
drop policy if exists "Admins delete lakbay-media" on storage.objects;

create policy "Staff upload lakbay-media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'lakbay-media' and private.is_staff());

create policy "Staff update lakbay-media"
  on storage.objects for update to authenticated
  using (bucket_id = 'lakbay-media' and private.is_staff())
  with check (bucket_id = 'lakbay-media' and private.is_staff());

create policy "Publishers delete lakbay-media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'lakbay-media' and private.staff_has_permission('publish_content'));

-- 7. Privacy-Safe Website Visitors Analytics Table
create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  session_id text not null,
  device_type text not null check (device_type in ('mobile', 'desktop')),
  referrer_host text not null default '',
  visited_at timestamptz not null default now()
);

create index if not exists idx_page_views_visited_at on public.page_views(visited_at desc);
create index if not exists idx_page_views_path on public.page_views(path, visited_at desc);

alter table public.page_views enable row level security;

create policy "Visitors log public page views"
  on public.page_views for insert
  to anon, authenticated
  with check (
    char_length(path) between 1 and 200
    and not (path like '/core%')
    and char_length(session_id) between 4 and 120
    and device_type in ('mobile', 'desktop')
  );

create policy "Staff reads visitor analytics"
  on public.page_views for select
  to authenticated
  using (private.is_staff());

grant select, insert, update, delete on public.staff_roles to authenticated;
grant insert on public.page_views to anon, authenticated;
grant select on public.page_views to authenticated;
