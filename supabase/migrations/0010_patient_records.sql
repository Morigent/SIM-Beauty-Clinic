-- LuxeDerm — Patient-facing medical history.
--
-- FR: a patient sees every prescription, diagnosis, and note written for their
-- own appointments; other patients must never see them, and only the assigned
-- doctor can add them. Both guards already live in 0006 RLS:
--   * medical_record_revisions_select_patient  -> own records only
--   * medical_record_revisions_insert_doctor   -> assigned doctor only
--
-- This migration only adds a read-only RPC that collapses a patient's own
-- records to their latest revision, so the app never queries revision internals
-- from the client or re-implements the ownership check in JS.

create or replace function public.patient_medical_history(p_limit int default 100)
returns table (
  record_id           uuid,
  appointment_id      uuid,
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
    mr.id,
    a.id,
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
  from public.medical_records mr
  join public.appointments a on a.id = mr.appointment_id
  join public.treatments t on t.id = a.treatment_id
  join public.profiles dp on dp.id = mr.doctor_id
  left join lateral (
    select r.id, r.diagnosis, r.notes, r.prescription, r.follow_up_at,
           r.needs_approval, r.created_at
      from public.medical_record_revisions r
     where r.record_id = mr.id
     order by r.version desc
     limit 1
  ) rev on true
  where mr.patient_id = (select auth.uid())
  order by a.starts_at desc
  limit greatest(coalesce(p_limit, 100), 1);
end;
$$;

revoke all on function public.patient_medical_history(int) from public;
grant execute on function public.patient_medical_history(int) to authenticated;
