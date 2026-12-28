-- LuxeDerm — Scope the append-only revision guard to API roles.
-- FR-DOK-08 rejects update/delete for anon/authenticated (no policies grant
-- those verbs anyway); service/DB roles stay allowed for maintenance. Re-runs
-- safely over 0006 on fresh databases.

create or replace function public.prevent_medical_record_revision_mutation()
returns trigger
language plpgsql set search_path = '' as $$
begin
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
