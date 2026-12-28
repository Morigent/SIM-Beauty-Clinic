-- LuxeDerm — Patient medical history keyed by appointment.
--
-- Refines 0010: a patient's page must list every appointment they have booked
-- (scheduled, ongoing, completed, cancelled), with the latest medical-record
-- revision attached when one exists. 0010 started from medical_records, which
-- only exist after the assigned doctor opens the visit, so upcoming visits
-- without a record yet were invisible.
--
-- Ownership stays enforced by 0006 RLS (own records only; only the assigned
-- doctor can insert revisions) plus the app_role() guard below.

drop function if exists public.patient_medical_history(int);

create or replace function public.patient_medical_history(p_limit int default 100)
returns table (
  appointment_id      uuid,
  record_id           uuid,
  starts_at           timestamptz,
  status              public.appointment_status,
  treatment_name      text,
  doctor_name         text,
  diagnosis           text,
  notes               text,
  prescription        jsonb,
  follow_up_at        timestamptz,
  needs_approval      boolean,
  has_revision        boolean,
  revision_created_at timestamptz
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.app_role() is distinct from 'patient'::public.user_role then
    raise exception 'Patient access required' using errcode = '42501';
  end if;

  return query
  select
    a.id,
    mr.id,
    a.starts_at,
    a.status,
    t.name,
    dp.full_name,
    rev.diagnosis,
    rev.notes,
    rev.prescription,
    rev.follow_up_at,
    coalesce(rev.needs_approval, false),
    rev.id is not null,
    rev.created_at
  from public.appointments a
  join public.treatments t on t.id = a.treatment_id
  join public.profiles dp on dp.id = a.doctor_id
  left join public.medical_records mr on mr.appointment_id = a.id
  left join lateral (
    select r.id, r.diagnosis, r.notes, r.prescription, r.follow_up_at,
           r.needs_approval, r.created_at
      from public.medical_record_revisions r
     where r.record_id = mr.id
     order by r.version desc
     limit 1
  ) rev on true
  where a.patient_id = (select auth.uid())
  order by a.starts_at desc
  limit greatest(coalesce(p_limit, 100), 1);
end;
$$;

revoke all on function public.patient_medical_history(int) from public;
grant execute on function public.patient_medical_history(int) to authenticated;
