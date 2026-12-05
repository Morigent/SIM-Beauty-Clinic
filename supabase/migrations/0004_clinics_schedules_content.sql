-- LuxeDerm — Clinics, doctor schedules, quotes in site_content, and nearest_clinics RPC.
-- Ensures all clinic, schedule, and quote data comes from Supabase.

-- ---------------------------------------------------------------------------
-- 1. Clinics table & nearest_clinics RPC (prd.md §5.7)
-- ---------------------------------------------------------------------------

create table if not exists public.clinics (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique,
  name          text not null,
  address       text not null,
  city_label    text not null default 'South Jakarta',
  phone         text,
  email         text,
  lat           double precision not null,
  lng           double precision not null,
  opening_hours jsonb not null default '{}'::jsonb,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

drop trigger if exists clinics_set_updated_at on public.clinics;
create trigger clinics_set_updated_at before update on public.clinics
  for each row execute function public.set_updated_at();

alter table public.clinics enable row level security;

drop policy if exists clinics_select_active on public.clinics;
create policy clinics_select_active on public.clinics
  for select to anon, authenticated using (is_active);

drop policy if exists clinics_manage_admin on public.clinics;
create policy clinics_manage_admin on public.clinics
  for all to authenticated
  using (public.app_role() = 'admin')
  with check (public.app_role() = 'admin');

insert into public.clinics (
  slug, name, address, city_label, phone, email, lat, lng, opening_hours, is_active
)
values (
  'kemang',
  'LuxeDerm Kemang',
  'Jl. Kemang Raya No. 88, South Jakarta 12730',
  'Kemang, South Jakarta',
  '+62 812 3456 7890',
  'hello@luxederm.id',
  -6.260718,
  106.813497,
  '{"mon":[["09:00","20:00"]],"tue":[["09:00","20:00"]],"wed":[["09:00","20:00"]],"thu":[["09:00","20:00"]],"fri":[["09:00","20:00"]],"sat":[["09:00","18:00"]],"sun":[["10:00","16:00"]]}'::jsonb,
  true
)
on conflict (slug) do nothing;

create or replace function public.nearest_clinics(
  user_lat double precision,
  user_lng double precision
)
returns table (
  id uuid,
  slug text,
  name text,
  address text,
  city_label text,
  phone text,
  email text,
  lat double precision,
  lng double precision,
  opening_hours jsonb,
  distance_km double precision
)
language sql stable security definer set search_path = '' as $$
  select
    c.id,
    c.slug,
    c.name,
    c.address,
    c.city_label,
    c.phone,
    c.email,
    c.lat,
    c.lng,
    c.opening_hours,
    6371 * acos(
      least(
        1.0::double precision,
        greatest(
          -1.0::double precision,
          cos(radians(user_lat)) * cos(radians(c.lat)) *
          cos(radians(c.lng) - radians(user_lng)) +
          sin(radians(user_lat)) * sin(radians(c.lat))
        )
      )
    ) as distance_km
  from public.clinics c
  where c.is_active
  order by distance_km
  limit 5;
$$;

revoke all on function public.nearest_clinics(double precision, double precision) from public;
grant execute on function public.nearest_clinics(double precision, double precision) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Doctor schedules & exceptions (prd.md §5.3)
-- ---------------------------------------------------------------------------

create table if not exists public.doctor_schedules (
  id         uuid primary key default gen_random_uuid(),
  doctor_id  uuid not null references public.doctor_profiles(doctor_id) on delete cascade,
  weekday    int  not null check (weekday between 0 and 6),
  start_time time not null,
  end_time   time not null,
  slot_min   int  not null default 90 check (slot_min > 0),
  check (start_time < end_time),
  unique (doctor_id, weekday)
);

create table if not exists public.schedule_exceptions (
  id        uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctor_profiles(doctor_id) on delete cascade,
  off_date  date not null,
  reason    text,
  unique (doctor_id, off_date)
);

alter table public.doctor_schedules enable row level security;
alter table public.schedule_exceptions enable row level security;

drop policy if exists doctor_schedules_select_all on public.doctor_schedules;
create policy doctor_schedules_select_all on public.doctor_schedules
  for select to anon, authenticated using (true);

drop policy if exists doctor_schedules_manage_admin on public.doctor_schedules;
create policy doctor_schedules_manage_admin on public.doctor_schedules
  for all to authenticated
  using (public.app_role() = 'admin')
  with check (public.app_role() = 'admin');

drop policy if exists schedule_exceptions_select_all on public.schedule_exceptions;
create policy schedule_exceptions_select_all on public.schedule_exceptions
  for select to anon, authenticated using (true);

drop policy if exists schedule_exceptions_manage_admin on public.schedule_exceptions;
create policy schedule_exceptions_manage_admin on public.schedule_exceptions
  for all to authenticated
  using (public.app_role() = 'admin')
  with check (public.app_role() = 'admin');

insert into public.doctor_schedules (doctor_id, weekday, start_time, end_time, slot_min)
select
  dp.doctor_id,
  w.weekday,
  case when w.weekday = 0 then time '10:00' else time '09:00' end,
  case when w.weekday = 0 then time '16:00' else time '18:00' end,
  90
from public.doctor_profiles dp
cross join (values (0), (1), (2), (3), (4), (5), (6)) as w(weekday)
where dp.is_active
on conflict (doctor_id, weekday) do nothing;

create or replace function public.list_doctor_schedule_slots(
  p_doctor_slug text,
  p_date date
)
returns table (slot_time text)
language sql stable security definer set search_path = '' as $$
  select to_char(gs, 'HH24:MI') as slot_time
  from public.doctor_profiles dp
  join public.doctor_schedules ds
    on ds.doctor_id = dp.doctor_id
   and ds.weekday = extract(dow from p_date)::int
  cross join lateral generate_series(
    p_date::timestamp + ds.start_time,
    p_date::timestamp + ds.end_time - interval '1 minute',
    make_interval(mins => ds.slot_min)
  ) as gs
  where dp.slug = p_doctor_slug
    and dp.is_active
    and not exists (
      select 1
      from public.schedule_exceptions se
      where se.doctor_id = dp.doctor_id
        and se.off_date = p_date
    )
  order by gs;
$$;

revoke all on function public.list_doctor_schedule_slots(text, date) from public;
grant execute on function public.list_doctor_schedule_slots(text, date) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Quotes inside site_content
-- ---------------------------------------------------------------------------

alter table public.site_content drop constraint if exists site_content_kind_check;
alter table public.site_content
  add constraint site_content_kind_check
  check (kind in ('service', 'testimonial', 'gallery', 'article', 'quote'));

insert into public.site_content (content_key, kind, sort_order, is_published, payload)
values
  ('quote-1', 'quote', 1, true, '{"quote":"Healthy skin is a reflection of gentle, consistent care.","author":"LuxeDerm Philosophy"}'::jsonb),
  ('quote-2', 'quote', 2, true, '{"quote":"In every walk with nature one receives far more than he seeks.","author":"John Muir"}'::jsonb),
  ('quote-3', 'quote', 3, true, '{"quote":"Invest in your skin — it is going to represent you for a very long time.","author":"Linden Tyler"}'::jsonb),
  ('quote-4', 'quote', 4, true, '{"quote":"Glow comes from confidence, patience, and personalized science.","author":"Dr. Ava Chen"}'::jsonb)
on conflict (content_key) do nothing;

-- ---------------------------------------------------------------------------
-- 4. Table grants for Supabase API roles
-- ---------------------------------------------------------------------------

grant select on
  public.clinics,
  public.doctor_schedules,
  public.schedule_exceptions
to anon;

grant select, insert, update, delete on
  public.clinics,
  public.doctor_schedules,
  public.schedule_exceptions
to authenticated;

grant all privileges on all tables in schema public to service_role;
