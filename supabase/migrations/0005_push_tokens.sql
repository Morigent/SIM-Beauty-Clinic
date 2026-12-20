-- LuxeDerm — Store Expo Push Tokens per authenticated device/user for remote push dispatch.

create table if not exists public.push_tokens (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  expo_push_token text not null,
  platform        text not null check (platform in ('ios', 'android', 'web')),
  device_name     text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, expo_push_token)
);

create index if not exists push_tokens_user_idx on public.push_tokens (user_id);

drop trigger if exists push_tokens_set_updated_at on public.push_tokens;
create trigger push_tokens_set_updated_at before update on public.push_tokens
  for each row execute function public.set_updated_at();

alter table public.push_tokens enable row level security;

drop policy if exists push_tokens_own_all on public.push_tokens;
create policy push_tokens_own_all on public.push_tokens
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists push_tokens_admin_select on public.push_tokens;
create policy push_tokens_admin_select on public.push_tokens
  for select to authenticated
  using (public.app_role() = 'admin');

grant select, insert, update, delete on public.push_tokens to authenticated;
grant all privileges on public.push_tokens to service_role;
