-- Grant table & sequence privileges to Supabase API roles so RLS policies
-- (rather than missing default ACLs on the postgres role) govern access.

grant usage on schema public to anon, authenticated, service_role;

grant select on
  public.treatments,
  public.doctor_profiles,
  public.doctor_treatments,
  public.site_content
to anon;

grant select, insert, update, delete on
  public.profiles,
  public.patient_details,
  public.doctor_profiles,
  public.treatments,
  public.doctor_treatments,
  public.appointments,
  public.site_content
to authenticated;

grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to anon, authenticated;
grant all privileges on all sequences in schema public to service_role;
