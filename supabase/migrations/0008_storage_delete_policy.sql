-- LuxeDerm — Allow the assigned doctor/admin to delete orphan uploads in the
-- private medical-records bucket (rollback after a failed attachment insert).
-- Only objects with no medical_record_attachments row can be deleted, so a
-- registered before/after photo can never be removed from storage this way.

drop policy if exists medical_records_storage_delete on storage.objects;
create policy medical_records_storage_delete on storage.objects
  for delete to authenticated using (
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
    )
    and not exists (
      select 1 from public.medical_record_attachments a
      where a.storage_path = name
    )
  );
