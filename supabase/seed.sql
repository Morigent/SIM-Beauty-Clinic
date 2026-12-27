-- Demo QA accounts. Email confirmation is enabled on the project, so an account
-- cannot be completed from the app without a working SMTP setup. These rows
-- keep the demo usable; delete them once real onboarding is live.
-- Passwords are the same demo credentials the app shipped with before Supabase
-- auth existed (previously in src/utils/data.ts).
--
-- Doctor tester: dr.ava@luxederm.com / doctor123 (the auth user itself is
-- created without a password by 0001_init.sql; this seed adds the password,
-- an email identity, a demo patient appointment, and an active photo consent).

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
select
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  v.email,
  extensions.crypt(v.password, extensions.gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object('full_name', v.full_name),
  now(),
  now()
from (values
  ('ava@luxederm.com',   'ava123',   'Ava Chen'),
  ('noah@luxederm.com',  'noah123',  'Noah Patel'),
  ('admin@luxederm.com', 'admin123', 'LuxeDerm Admin')
) as v(email, password, full_name)
where not exists (select 1 from auth.users u where u.email = v.email);

-- Doctor tester password (existing auth user from 0001_init.sql).
update auth.users
set
  encrypted_password = extensions.crypt('doctor123', extensions.gen_salt('bf')),
  email_confirmed_at = coalesce(email_confirmed_at, now()),
  updated_at = now()
where email = 'dr.ava@luxederm.com';

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select
  u.email,
  u.id,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
  'email',
  now(), now(), now()
from auth.users u
where u.email in (
  'ava@luxederm.com',
  'noah@luxederm.com',
  'admin@luxederm.com',
  'dr.ava@luxederm.com'
)
  and not exists (
    select 1 from auth.identities i
    where i.provider_id = u.email and i.provider = 'email'
  );

update public.profiles p
set role = 'admin'
from auth.users u
where p.id = u.id
  and u.email = 'admin@luxederm.com';

-- Demo booking for the doctor tester (tomorrow 10:00 server time).
insert into public.appointments (
  patient_id, doctor_id, treatment_id, starts_at, ends_at, status, source
)
select
  pt.id,
  dp.doctor_id,
  t.id,
  v.starts_at,
  v.starts_at + make_interval(mins => t.duration_min),
  'confirmed',
  'app'
from auth.users pu
join public.profiles pt on pt.id = pu.id
join auth.users du on du.email = 'dr.ava@luxederm.com'
join public.doctor_profiles dp on dp.doctor_id = du.id
join public.treatments t on t.slug = 'hydrafacial'
cross join lateral (
  select date_trunc('day', now()) + interval '1 day 10 hours' as starts_at
) v
where pu.email = 'ava@luxederm.com'
  and not exists (
    select 1 from public.appointments a
    where a.doctor_id = dp.doctor_id
      and a.patient_id = pt.id
      and a.treatment_id = t.id
      and a.status in ('pending', 'confirmed', 'completed')
  );

-- Active internal-record photo consent so the seeded appointment can upload
-- before/after photos (FR-DOK-05, prd.md §11).
insert into public.photo_consents (patient_id, scope)
select pt.id, 'internal_record'
from auth.users pu
join public.profiles pt on pt.id = pu.id
where pu.email = 'ava@luxederm.com'
  and not exists (
    select 1 from public.photo_consents pc
    where pc.patient_id = pt.id
      and pc.scope = 'internal_record'
      and pc.revoked_at is null
  );

-- GoTrue scans these token columns into non-nullable strings; rows inserted by
-- SQL must carry '' rather than null or every auth query fails with
-- "Database error querying schema".
update auth.users
set
  confirmation_token         = coalesce(confirmation_token, ''),
  recovery_token             = coalesce(recovery_token, ''),
  email_change               = coalesce(email_change, ''),
  email_change_token_new     = coalesce(email_change_token_new, ''),
  email_change_token_current = coalesce(email_change_token_current, ''),
  phone_change               = coalesce(phone_change, ''),
  phone_change_token         = coalesce(phone_change_token, ''),
  reauthentication_token     = coalesce(reauthentication_token, '');
