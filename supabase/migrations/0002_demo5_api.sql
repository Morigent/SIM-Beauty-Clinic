-- LuxeDerm — Demo 5 API extensions for existing UI screens.
-- Builds on 0001_init.sql without altering existing migration history:
--   * public.app_role()                — role helper for RLS & RPC checks (prd.md §3)
--   * public.list_doctors()            — public doctor catalog + names + treatment slugs
--   * public.list_booked_slots()       — privacy-safe occupied slot times for booking UI
--   * public.site_content              — landing page services & testimonials (prd.md §5.8)
--   * Admin RLS policies + RPC summary — replaces hardcoded admin panel credentials/stats

-- Ensure seeded auth.users rows from 0001_init.sql never fail GoTrue null-token scans
-- even before seed.sql runs.
update auth.users
set
  confirmation_token         = coalesce(confirmation_token, ''),
  recovery_token             = coalesce(recovery_token, ''),
  email_change               = coalesce(email_change, ''),
  email_change_token_new     = coalesce(email_change_token_new, ''),
  email_change_token_current = coalesce(email_change_token_current, ''),
  phone_change               = coalesce(phone_change, ''),
  phone_change_token         = coalesce(phone_change_token, ''),
  reauthentication_token     = coalesce(reauthentication_token, '')
where confirmation_token is null
   or recovery_token is null
   or email_change is null
   or email_change_token_new is null
   or email_change_token_current is null
   or phone_change is null
   or phone_change_token is null
   or reauthentication_token is null;

-- ---------------------------------------------------------------------------
-- Role helper (prd.md §3)
-- ---------------------------------------------------------------------------

create or replace function public.app_role() returns public.user_role
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where id = auth.uid();
$$;

revoke all on function public.app_role() from public;
grant execute on function public.app_role() to authenticated;

-- ---------------------------------------------------------------------------
-- Public catalog & slot availability RPCs
-- ---------------------------------------------------------------------------

-- Exposes only public doctor card fields while keeping public.profiles private.
create or replace function public.list_doctors()
returns table (
  slug text,
  full_name text,
  specialty text,
  bio text,
  avatar_path text,
  treatment_slugs text[]
)
language sql stable security definer set search_path = '' as $$
  select
    dp.slug,
    p.full_name,
    dp.specialty,
    dp.bio,
    dp.avatar_path,
    coalesce(
      array_agg(t.slug order by t.name) filter (where t.slug is not null and t.is_active),
      '{}'::text[]
    ) as treatment_slugs
  from public.doctor_profiles dp
  join public.profiles p on p.id = dp.doctor_id
  left join public.doctor_treatments dt on dt.doctor_id = dp.doctor_id
  left join public.treatments t on t.id = dt.treatment_id
  where dp.is_active
  group by dp.doctor_id, dp.slug, p.full_name, dp.specialty, dp.bio, dp.avatar_path
  order by p.full_name;
$$;

revoke all on function public.list_doctors() from public;
grant execute on function public.list_doctors() to anon, authenticated;

-- Exposes only occupied timestamps for a doctor in a time window so patients
-- cannot query other patients' appointments directly.
create or replace function public.list_booked_slots(
  p_doctor_slug text,
  p_range_start timestamptz,
  p_range_end timestamptz
)
returns table (starts_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select a.starts_at
  from public.appointments a
  join public.doctor_profiles dp on dp.doctor_id = a.doctor_id
  where dp.slug = p_doctor_slug
    and a.status in ('pending', 'confirmed')
    and a.starts_at >= p_range_start
    and a.starts_at < p_range_end
  order by a.starts_at;
$$;

revoke all on function public.list_booked_slots(text, timestamptz, timestamptz) from public;
grant execute on function public.list_booked_slots(text, timestamptz, timestamptz) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Landing page content (prd.md §5.8)
-- ---------------------------------------------------------------------------

create table if not exists public.site_content (
  id           uuid primary key default gen_random_uuid(),
  content_key  text not null unique,
  kind         text not null check (kind in ('service', 'testimonial', 'gallery', 'article')),
  payload      jsonb not null,
  sort_order   int not null default 0,
  is_published boolean not null default false,
  updated_at   timestamptz not null default now()
);

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at before update on public.site_content
  for each row execute function public.set_updated_at();

alter table public.site_content enable row level security;

drop policy if exists site_content_select_published on public.site_content;
create policy site_content_select_published on public.site_content
  for select to anon, authenticated using (is_published);

drop policy if exists site_content_manage_admin on public.site_content;
create policy site_content_manage_admin on public.site_content
  for all to authenticated
  using (public.app_role() = 'admin')
  with check (public.app_role() = 'admin');

insert into public.site_content (content_key, kind, sort_order, is_published, payload)
values
  ('service-1', 'service', 1, true, '{"id":"1","label":"Facial Treatment","emoji":"✨"}'::jsonb),
  ('service-2', 'service', 2, true, '{"id":"2","label":"Skin Brightening","emoji":"🌟"}'::jsonb),
  ('service-3', 'service', 3, true, '{"id":"3","label":"Anti-Aging","emoji":"🌿"}'::jsonb),
  ('service-4', 'service', 4, true, '{"id":"4","label":"Acne Therapy","emoji":"💧"}'::jsonb),
  ('service-5', 'service', 5, true, '{"id":"5","label":"Laser Therapy","emoji":"🔬"}'::jsonb),
  ('service-6', 'service', 6, true, '{"id":"6","label":"Body Sculpting","emoji":"💆"}'::jsonb),
  ('testimonial-1', 'testimonial', 1, true, '{"id":"1","name":"Amelia R.","service":"Facial Treatment","initials":"AR","rating":5,"text":"Absolutely transformed my skin. The team was professional, gentle, and truly understood my needs. I left glowing!"}'::jsonb),
  ('testimonial-2', 'testimonial', 2, true, '{"id":"2","name":"Sofia M.","service":"Skin Brightening","initials":"SM","rating":5,"text":"I''ve tried many clinics before but LuxeDerm is on another level. My complexion has never looked this even and radiant."}'::jsonb),
  ('testimonial-3', 'testimonial', 3, true, '{"id":"3","name":"Yuna K.","service":"Anti-Aging Therapy","initials":"YK","rating":5,"text":"After just three sessions I noticed a visible difference. Friends keep asking what my secret is — it''s LuxeDerm!"}'::jsonb),
  ('testimonial-4', 'testimonial', 4, true, '{"id":"4","name":"Clara B.","service":"Acne Therapy","initials":"CB","rating":4,"text":"Finally found a solution that works for my stubborn acne. Kind staff and a calming environment. Highly recommend."}'::jsonb),
  ('testimonial-5', 'testimonial', 5, true, '{"id":"5","name":"Nadia L.","service":"Laser Therapy","initials":"NL","rating":5,"text":"Painless, quick, and incredibly effective. The results speak for themselves — smooth skin I never thought possible."}'::jsonb)
on conflict (content_key) do nothing;

-- ---------------------------------------------------------------------------
-- Admin RLS & dashboard summary RPC
-- ---------------------------------------------------------------------------

drop policy if exists profiles_select_admin on public.profiles;
create policy profiles_select_admin on public.profiles
  for select to authenticated using (public.app_role() = 'admin');

drop policy if exists appointments_select_admin on public.appointments;
create policy appointments_select_admin on public.appointments
  for select to authenticated using (public.app_role() = 'admin');

drop policy if exists appointments_update_admin on public.appointments;
create policy appointments_update_admin on public.appointments
  for update to authenticated
  using (public.app_role() = 'admin')
  with check (public.app_role() = 'admin');

drop policy if exists treatments_manage_admin on public.treatments;
create policy treatments_manage_admin on public.treatments
  for all to authenticated
  using (public.app_role() = 'admin')
  with check (public.app_role() = 'admin');

drop policy if exists doctor_profiles_manage_admin on public.doctor_profiles;
create policy doctor_profiles_manage_admin on public.doctor_profiles
  for all to authenticated
  using (public.app_role() = 'admin')
  with check (public.app_role() = 'admin');

drop policy if exists doctor_treatments_manage_admin on public.doctor_treatments;
create policy doctor_treatments_manage_admin on public.doctor_treatments
  for all to authenticated
  using (public.app_role() = 'admin')
  with check (public.app_role() = 'admin');

create or replace function public.admin_list_appointments(p_limit int default 15)
returns table (
  id uuid,
  patient_name text,
  doctor_name text,
  treatment_name text,
  starts_at timestamptz,
  status public.appointment_status
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.app_role() is distinct from 'admin'::public.user_role then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  return query
  select
    a.id,
    pt.full_name as patient_name,
    doc_p.full_name as doctor_name,
    t.name as treatment_name,
    a.starts_at,
    a.status
  from public.appointments a
  join public.profiles pt on pt.id = a.patient_id
  join public.doctor_profiles dp on dp.doctor_id = a.doctor_id
  join public.profiles doc_p on doc_p.id = dp.doctor_id
  join public.treatments t on t.id = a.treatment_id
  order by a.starts_at desc
  limit greatest(coalesce(p_limit, 15), 1);
end;
$$;

revoke all on function public.admin_list_appointments(int) from public;
grant execute on function public.admin_list_appointments(int) to authenticated;
