-- LoveStory username/email login. Safe incremental migration: does not delete
-- couples, memories, comments, announcements, admin records, or Auth users.
-- Run after the existing multicouple and profile_names migrations.

-- Private identity map: never expose account emails through public profile RLS.
create table if not exists public.love_login_identities (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  username text not null check (username ~ '^[a-z0-9_]{3,24}$'),
  email_confirmed_at timestamptz,
  updated_at timestamptz not null default now()
);

create unique index if not exists love_login_identities_username_lower_uidx
  on public.love_login_identities (lower(username));
create unique index if not exists love_login_identities_email_lower_uidx
  on public.love_login_identities (lower(email));

alter table public.love_login_identities enable row level security;
revoke all on public.love_login_identities from anon, authenticated;
grant select, insert, update, delete on public.love_login_identities to service_role;

-- Private, IP-hash-only rate limit for the public login resolver.
create table if not exists public.love_username_login_limits (
  key_hash text primary key,
  window_started_at timestamptz not null default now(),
  attempts integer not null default 0
);
alter table public.love_username_login_limits enable row level security;
revoke all on public.love_username_login_limits from anon, authenticated;
grant select, insert, update, delete on public.love_username_login_limits to service_role;

create or replace function public.love_consume_username_login_attempt(p_key_hash text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempts integer;
begin
  insert into public.love_username_login_limits(key_hash, window_started_at, attempts)
  values (p_key_hash, now(), 1)
  on conflict (key_hash) do update
    set window_started_at = case
          when public.love_username_login_limits.window_started_at < now() - interval '15 minutes' then now()
          else public.love_username_login_limits.window_started_at end,
        attempts = case
          when public.love_username_login_limits.window_started_at < now() - interval '15 minutes' then 1
          else public.love_username_login_limits.attempts + 1 end
  returning attempts into v_attempts;
  return v_attempts <= 10;
end;
$$;

create or replace function public.love_reset_username_login_attempts(p_key_hash text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.love_username_login_limits where key_hash = p_key_hash;
$$;

revoke all on function public.love_consume_username_login_attempt(text) from public, anon, authenticated;
revoke all on function public.love_reset_username_login_attempts(text) from public, anon, authenticated;
grant execute on function public.love_consume_username_login_attempt(text) to service_role;
grant execute on function public.love_reset_username_login_attempts(text) to service_role;

-- Keep profile display names independent from login usernames.
create or replace function public.love_sync_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_username text;
begin
  select display_name into v_name
  from public.love_profiles where user_id = new.id;

  v_name := left(trim(coalesce(
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    nullif(v_name, ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Foydalanuvchi'
  )), 60);

  insert into public.love_profiles(user_id, display_name)
  values (new.id, v_name)
  on conflict (user_id) do update
    set display_name = excluded.display_name,
        updated_at = now();

  select username into v_username
  from public.love_login_identities where user_id = new.id;

  v_username := lower(coalesce(
    nullif(new.raw_user_meta_data ->> 'username', ''),
    nullif(v_username, ''),
    'user_' || replace(left(new.id::text, 12), '-', '')
  ));

  if new.email is not null then
    insert into public.love_login_identities(user_id, email, username, email_confirmed_at)
    values (new.id, lower(new.email), v_username, new.email_confirmed_at)
    on conflict (user_id) do update
      set email = excluded.email,
          username = excluded.username,
          email_confirmed_at = excluded.email_confirmed_at,
          updated_at = now();
  end if;
  return new;
end;
$$;

-- Existing accounts receive private generated usernames (user_<id fragment>).
-- They can continue using email; no existing Auth user or content is changed.
insert into public.love_profiles(user_id, display_name)
select u.id,
  left(trim(coalesce(
    nullif(u.raw_user_meta_data ->> 'display_name', ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Foydalanuvchi'
  )), 60)
from auth.users u
on conflict (user_id) do nothing;

insert into public.love_login_identities(user_id, email, username, email_confirmed_at)
select u.id,
       lower(u.email),
       lower(coalesce(nullif(u.raw_user_meta_data ->> 'username', ''),
                      'user_' || replace(left(u.id::text, 12), '-', ''))),
       u.email_confirmed_at
from auth.users u
where u.email is not null
on conflict (user_id) do update
  set email = excluded.email,
      email_confirmed_at = excluded.email_confirmed_at,
      updated_at = now();

-- Attach trigger after backfill. It also syncs metadata/email/confirmation changes.
drop trigger if exists love_auth_profile_sync on auth.users;
create trigger love_auth_profile_sync
  after insert or update of email, raw_user_meta_data, email_confirmed_at on auth.users
  for each row execute function public.love_sync_profile_from_auth();

notify pgrst, 'reload schema';
