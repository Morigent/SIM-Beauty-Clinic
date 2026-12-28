-- LuxeDerm — Rekam Medis Elektronik (RME) + foto before/after.
-- Source of truth: prd.md §5.5, §5.9, §5.10, §6.2, §7.
--
-- Append-only: medical_record_revisions has select + insert policies only and
-- a trigger rejecting update/delete even for direct SQL. Photos live in the
-- private `medical-records` bucket at `{patient_id}/{record_id}/{uuid}.jpg`
-- and are only ever served through short-lived signed URLs.

-- ---------------------------------------------------------------------------
-- 1. Enum & tables (prd.md §5.5)
-- ---------------------------------------------------------------------------

do $$
begin
  if not exists (
    select 1 from pg_type t
    join pg_namespace n on n.oid = t.typnamespace
    where t.typname = 'attachment_kind' and n.nspname = 'public'
  ) then
    create type public.attachment_kind as enum ('before', 'after', 'document');
  end if;
end
$$;

create table if not exists public.photo_consents (
  id         uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id),
  scope      text not null check (scope in ('internal_record', 'public_gallery')),
  signed_at  timestamptz not null default now(),
  revoked_at timestamptz
);

create index if not exists photo_consents_patient_idx
  on public.photo_consents (patient_id, scope);

create table if not exists public.medical_records (
  id             uuid primary key default gen_random_uuid(),
  appointment_id uuid not null unique references public.appointments(id) on delete restrict,
  patient_id     uuid not null references public.profiles(id),
  doctor_id      uuid not null references public.doctor_profiles(doctor_id),
  created_at     timestamptz not null default now()
);

create index if not exists medical_records_patient_idx
  on public.medical_records (patient_id);
create index if not exists medical_records_doctor_idx
  on public.medical_records (doctor_id);

create table if not exists public.medical_record_revisions (
  id            uuid primary key default gen_random_uuid(),
  record_id     uuid not null references public.medical_records(id) on delete restrict,
  version       int not null,
  diagnosis     text,
  notes         text,
  prescription  jsonb check (
    prescription is null or jsonb_typeof(prescription) = 'array'
  ),
  follow_up_at  timestamptz,
  needs_approval boolean not null default false,
  created_by    uuid not null references public.profiles(id) default auth.uid(),
  created_at    timestamptz not null default now(),
  unique (record_id, version)
);

create table if not exists public.medical_record_attachments (
  id           uuid primary key default gen_random_uuid(),
  record_id    uuid not null references public.medical_records(id) on delete restrict,
  storage_path text not null,
  kind         public.attachment_kind not null,
  consent_id   uuid references public.photo_consents(id) on delete restrict,
  captured_at  timestamptz not null default now(),
  created_by   uuid not null references public.profiles(id) default auth.uid()
);

create index if not exists medical_record_attachments_record_idx
  on public.medical_record_attachments (record_id, kind);

-- ---------------------------------------------------------------------------
-- 2. Append-only & attachment validation triggers
-- ---------------------------------------------------------------------------

create or replace function public.prevent_medical_record_revision_mutation()
returns trigger
language plpgsql set search_path = '' as $$
begin
  -- FR-DOK-08: API roles (anon/authenticated) can never edit or delete a
  -- revision. Service/DB roles stay allowed so maintenance can run.
  if current_user in ('anon', 'authenticated') then
    raise exception 'medical_record_revisions is append-only (FR-DOK-08)'
      using errcode = '42501';
  end if;
  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists medical_record_revisions_append_only
  on public.medical_record_revisions;
create trigger medical_record_revisions_append_only
  before update or delete on public.medical_record_revisions
  for each row execute function public.prevent_medical_record_revision_mutation();

-- FR-DOK-05: before/after photos need an active internal_record consent from
-- the record's own patient; storage path must stay inside that record folder.
create or replace function public.validate_medical_record_attachment()
returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_patient_id uuid;
  v_consent_patient uuid;
  v_consent_scope text;
  v_consent_revoked timestamptz;
begin
  select mr.patient_id
    into v_patient_id
    from public.medical_records mr
   where mr.id = new.record_id;

  if v_patient_id is null then
    raise exception 'Medical record not found' using errcode = '23503';
  end if;

  if length(new.storage_path) = 0
     or new.storage_path not like (v_patient_id::text || '/' || new.record_id::text || '/%') then
    raise exception 'storage_path must follow {patient_id}/{record_id}/{file}'
      using errcode = '23514';
  end if;

  if new.kind in ('before', 'after') then
    if new.consent_id is null then
      raise exception 'Photo consent is required for before/after photos'
        using errcode = '23514';
    end if;

    select pc.patient_id, pc.scope, pc.revoked_at
      into v_consent_patient, v_consent_scope, v_consent_revoked
      from public.photo_consents pc
     where pc.id = new.consent_id;

    if v_consent_patient is null
       or v_consent_patient <> v_patient_id
       or v_consent_scope <> 'internal_record'
       or v_consent_revoked is not null then
      raise exception 'An active internal_record photo consent for this patient is required'
        using errcode = '23514';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists medical_record_attachments_validate
  on public.medical_record_attachments;
create trigger medical_record_attachments_validate
  before insert on public.medical_record_attachments
  for each row execute function public.validate_medical_record_attachment();

-- ---------------------------------------------------------------------------
-- 3. RLS (prd.md §5.9)
-- ---------------------------------------------------------------------------

alter table public.photo_consents enable row level security;
alter table public.medical_records enable row level security;
alter table public.medical_record_revisions enable row level security;
alter table public.medical_record_attachments enable row level security;

-- photo_consents: patient sees/creates own; doctor sees consents of assigned
-- patients; admin manages.
drop policy if exists photo_consents_select_self on public.photo_consents;
create policy photo_consents_select_self on public.photo_consents
  for select to authenticated using (patient_id = (select auth.uid()));

drop policy if exists photo_consents_insert_self on public.photo_consents;
create policy photo_consents_insert_self on public.photo_consents
  for insert to authenticated with check (patient_id = (select auth.uid()));

drop policy if exists photo_consents_select_doctor on public.photo_consents;
create policy photo_consents_select_doctor on public.photo_consents
  for select to authenticated using (
    public.app_role() = 'doctor'
    and exists (
      select 1 from public.appointments a
      where a.patient_id = photo_consents.patient_id
        and a.doctor_id = (select auth.uid())
    )
  );

drop policy if exists photo_consents_manage_admin on public.photo_consents;
create policy photo_consents_manage_admin on public.photo_consents
  for all to authenticated
  using (public.app_role() = 'admin')
  with check (public.app_role() = 'admin');

-- medical_records: read own (patient), assigned (doctor), audited (admin);
-- only the assigned doctor creates the record for their appointment.
drop policy if exists medical_records_select_patient on public.medical_records;
create policy medical_records_select_patient on public.medical_records
  for select to authenticated using (patient_id = (select auth.uid()));

drop policy if exists medical_records_select_doctor on public.medical_records;
create policy medical_records_select_doctor on public.medical_records
  for select to authenticated using (doctor_id = (select auth.uid()));

drop policy if exists medical_records_select_admin on public.medical_records;
create policy medical_records_select_admin on public.medical_records
  for select to authenticated using (public.app_role() = 'admin');

drop policy if exists medical_records_insert_doctor on public.medical_records;
create policy medical_records_insert_doctor on public.medical_records
  for insert to authenticated with check (
    public.app_role() = 'doctor'
    and doctor_id = (select auth.uid())
    and exists (
      select 1 from public.appointments a
      where a.id = appointment_id
        and a.doctor_id = (select auth.uid())
        and a.patient_id = medical_records.patient_id
    )
  );

-- medical_record_revisions: select only + insert for assigned doctor; no
-- update/delete policies (append-only, FR-DOK-08).
drop policy if exists medical_record_revisions_select_patient on public.medical_record_revisions;
create policy medical_record_revisions_select_patient on public.medical_record_revisions
  for select to authenticated using (
    exists (
      select 1 from public.medical_records mr
      where mr.id = record_id and mr.patient_id = (select auth.uid())
    )
  );

drop policy if exists medical_record_revisions_select_doctor on public.medical_record_revisions;
create policy medical_record_revisions_select_doctor on public.medical_record_revisions
  for select to authenticated using (
    exists (
      select 1 from public.medical_records mr
      where mr.id = record_id and mr.doctor_id = (select auth.uid())
    )
  );

drop policy if exists medical_record_revisions_select_admin on public.medical_record_revisions;
create policy medical_record_revisions_select_admin on public.medical_record_revisions
  for select to authenticated using (public.app_role() = 'admin');

drop policy if exists medical_record_revisions_insert_doctor on public.medical_record_revisions;
create policy medical_record_revisions_insert_doctor on public.medical_record_revisions
  for insert to authenticated with check (
    public.app_role() = 'doctor'
    and created_by = (select auth.uid())
    and exists (
      select 1 from public.medical_records mr
      where mr.id = record_id and mr.doctor_id = (select auth.uid())
    )
  );

-- medical_record_attachments: select like revisions; insert only assigned doctor.
drop policy if exists medical_record_attachments_select_patient on public.medical_record_attachments;
create policy medical_record_attachments_select_patient on public.medical_record_attachments
  for select to authenticated using (
    exists (
      select 1 from public.medical_records mr
      where mr.id = record_id and mr.patient_id = (select auth.uid())
    )
  );

drop policy if exists medical_record_attachments_select_doctor on public.medical_record_attachments;
create policy medical_record_attachments_select_doctor on public.medical_record_attachments
  for select to authenticated using (
    exists (
      select 1 from public.medical_records mr
      where mr.id = record_id and mr.doctor_id = (select auth.uid())
    )
  );

drop policy if exists medical_record_attachments_select_admin on public.medical_record_attachments;
create policy medical_record_attachments_select_admin on public.medical_record_attachments
  for select to authenticated using (public.app_role() = 'admin');

drop policy if exists medical_record_attachments_insert_doctor on public.medical_record_attachments;
create policy medical_record_attachments_insert_doctor on public.medical_record_attachments
  for insert to authenticated with check (
    public.app_role() = 'doctor'
    and created_by = (select auth.uid())
    and exists (
      select 1 from public.medical_records mr
      where mr.id = record_id and mr.doctor_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- 4. Table grants — anon gets nothing; authenticated only gets the verbs RLS expects.
-- ---------------------------------------------------------------------------

revoke all on public.photo_consents from anon, authenticated;
revoke all on public.medical_records from anon, authenticated;
revoke all on public.medical_record_revisions from anon, authenticated;
revoke all on public.medical_record_attachments from anon, authenticated;

grant select, insert, update, delete on public.photo_consents to authenticated;
grant select, insert on public.medical_records to authenticated;
grant select, insert on public.medical_record_revisions to authenticated;
grant select, insert on public.medical_record_attachments to authenticated;

grant all privileges on
  public.photo_consents,
  public.medical_records,
  public.medical_record_revisions,
  public.medical_record_attachments
to service_role;

-- ---------------------------------------------------------------------------
-- 5. Storage bucket + object policies (prd.md §5.10)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'medical-records',
  'medical-records',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Read: admins, the assigned doctor, and the patient who owns the record.
-- Path must be `{patient_id}/{record_id}/{file}` and match a real record.
drop policy if exists medical_records_storage_select on storage.objects;
create policy medical_records_storage_select on storage.objects
  for select to authenticated using (
    bucket_id = 'medical-records'
    and split_part(name, '/', 1) <> ''
    and split_part(name, '/', 2) <> ''
    and split_part(name, '/', 3) <> ''
    and (
      public.app_role() = 'admin'
      or exists (
        select 1 from public.medical_records mr
        where mr.id::text = split_part(name, '/', 2)
          and mr.patient_id::text = split_part(name, '/', 1)
          and (
            mr.doctor_id = (select auth.uid())
            or mr.patient_id = (select auth.uid())
          )
      )
    )
  );

-- Write: assigned doctor (or admin) into a record folder that has an active
-- internal_record photo consent on file.
drop policy if exists medical_records_storage_insert on storage.objects;
create policy medical_records_storage_insert on storage.objects
  for insert to authenticated with check (
    bucket_id = 'medical-records'
    and split_part(name, '/', 1) <> ''
    and split_part(name, '/', 2) <> ''
    and split_part(name, '/', 3) <> ''
    and public.app_role() in ('doctor'::public.user_role, 'admin'::public.user_role)
    and exists (
      select 1 from public.medical_records mr
      where mr.id::text = split_part(name, '/', 2)
        and mr.patient_id::text = split_part(name, '/', 1)
        and (
          public.app_role() = 'admin'::public.user_role
          or mr.doctor_id = (select auth.uid())
        )
        and exists (
          select 1 from public.photo_consents pc
          where pc.patient_id = mr.patient_id
            and pc.scope = 'internal_record'
            and pc.revoked_at is null
        )
    )
  );

-- ---------------------------------------------------------------------------
-- 6. Doctor portal RPCs
-- ---------------------------------------------------------------------------

-- FR-DOK-01: assigned schedule for the signed-in doctor.
create or replace function public.doctor_list_appointments(p_limit int default 50)
returns table (
  id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  status public.appointment_status,
  patient_id uuid,
  patient_name text,
  treatment_name text,
  record_id uuid
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.app_role() is distinct from 'doctor'::public.user_role then
    raise exception 'Doctor access required' using errcode = '42501';
  end if;

  return query
  select
    a.id,
    a.starts_at,
    a.ends_at,
    a.status,
    a.patient_id,
    pt.full_name as patient_name,
    t.name as treatment_name,
    mr.id as record_id
  from public.appointments a
  join public.profiles pt on pt.id = a.patient_id
  join public.treatments t on t.id = a.treatment_id
  left join public.medical_records mr on mr.appointment_id = a.id
  where a.doctor_id = (select auth.uid())
  order by a.starts_at desc
  limit greatest(coalesce(p_limit, 50), 1);
end;
$$;

revoke all on function public.doctor_list_appointments(int) from public;
grant execute on function public.doctor_list_appointments(int) to authenticated;

-- Creates the single medical record for an assigned appointment (idempotent).
create or replace function public.doctor_ensure_medical_record(p_appointment_id uuid)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_patient_id uuid;
  v_doctor_id uuid;
  v_record_id uuid;
begin
  if public.app_role() is distinct from 'doctor'::public.user_role then
    raise exception 'Doctor access required' using errcode = '42501';
  end if;

  select a.patient_id, a.doctor_id
    into v_patient_id, v_doctor_id
    from public.appointments a
   where a.id = p_appointment_id;

  if v_doctor_id is null or v_doctor_id <> (select auth.uid()) then
    raise exception 'Appointment is not assigned to this doctor'
      using errcode = '42501';
  end if;

  insert into public.medical_records (appointment_id, patient_id, doctor_id)
  values (p_appointment_id, v_patient_id, v_doctor_id)
  on conflict (appointment_id) do update
    set appointment_id = excluded.appointment_id
  returning id into v_record_id;

  return v_record_id;
end;
$$;

revoke all on function public.doctor_ensure_medical_record(uuid) from public;
grant execute on function public.doctor_ensure_medical_record(uuid) to authenticated;

-- FR-DOK-08: edit = new immutable revision (version = max + 1), never overwrite.
create or replace function public.doctor_add_medical_record_revision(
  p_record_id uuid,
  p_diagnosis text,
  p_notes text,
  p_prescription jsonb default '[]'::jsonb,
  p_follow_up_at timestamptz default null,
  p_needs_approval boolean default false
)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_version int;
  v_revision_id uuid;
begin
  if public.app_role() is distinct from 'doctor'::public.user_role then
    raise exception 'Doctor access required' using errcode = '42501';
  end if;

  perform 1
    from public.medical_records mr
   where mr.id = p_record_id
     and mr.doctor_id = (select auth.uid())
   for update;

  if not found then
    raise exception 'Medical record is not assigned to this doctor'
      using errcode = '42501';
  end if;

  select coalesce(max(r.version), 0) + 1
    into v_version
    from public.medical_record_revisions r
   where r.record_id = p_record_id;

  insert into public.medical_record_revisions (
    record_id, version, diagnosis, notes, prescription, follow_up_at,
    needs_approval, created_by
  )
  values (
    p_record_id, v_version, p_diagnosis, p_notes,
    coalesce(p_prescription, '[]'::jsonb), p_follow_up_at,
    coalesce(p_needs_approval, false), (select auth.uid())
  )
  returning id into v_revision_id;

  return v_revision_id;
end;
$$;

revoke all on function public.doctor_add_medical_record_revision(
  uuid, text, text, jsonb, timestamptz, boolean
) from public;
grant execute on function public.doctor_add_medical_record_revision(
  uuid, text, text, jsonb, timestamptz, boolean
) to authenticated;
