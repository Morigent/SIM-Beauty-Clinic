-- LuxeDerm — Orphan-object cleanup in the private medical-records bucket.
--
-- Refines 0008: delete is allowed for the object's uploader (owner_id) or an
-- admin, but ONLY when no medical_record_attachments row still references the
-- object. This covers the app's rollback path (upload succeeded, attachment
-- insert failed) without ever letting a registered before/after photo be
-- removed from storage.

drop policy if exists medical_records_storage_delete on storage.objects;
create policy medical_records_storage_delete on storage.objects
  for delete to authenticated using (
    bucket_id = 'medical-records'
    and split_part(name, '/', 1) <> ''
    and split_part(name, '/', 2) <> ''
    and split_part(name, '/', 3) <> ''
    and public.app_role() in ('doctor'::public.user_role, 'admin'::public.user_role)
    and (
      public.app_role() = 'admin'::public.user_role
      or owner_id = (select auth.uid())::text
    )
    and not exists (
      select 1 from public.medical_record_attachments a
      where a.storage_path = name
    )
  );
