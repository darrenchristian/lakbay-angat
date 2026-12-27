-- V14: Allow Content Editors (manage_destinations) to update site_settings
-- so both Administrators and Content Editors can edit Angat History,
-- Suggested Itineraries, and Plan Your Visit / Visitor Guide in /core.

drop policy if exists "Authorized staff insert site settings" on public.site_settings;
drop policy if exists "Authorized staff update site settings" on public.site_settings;

create policy "Authorized staff insert site settings"
  on public.site_settings for insert
  to authenticated
  with check (
    private.staff_has_permission('manage_hero_video')
    or private.staff_has_permission('manage_theme_footer')
    or private.staff_has_permission('manage_cutouts')
    or private.staff_has_permission('manage_destinations')
  );

create policy "Authorized staff update site settings"
  on public.site_settings for update
  to authenticated
  using (
    private.staff_has_permission('manage_hero_video')
    or private.staff_has_permission('manage_theme_footer')
    or private.staff_has_permission('manage_cutouts')
    or private.staff_has_permission('manage_destinations')
  )
  with check (
    private.staff_has_permission('manage_hero_video')
    or private.staff_has_permission('manage_theme_footer')
    or private.staff_has_permission('manage_cutouts')
    or private.staff_has_permission('manage_destinations')
  );
