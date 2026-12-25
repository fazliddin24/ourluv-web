-- LoveStory: real profile names for greetings, couple titles, memories and comments.
-- Run AFTER multicouple_migration.sql. Does not delete existing data.

create table if not exists public.love_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  updated_at timestamptz not null default now(),
  constraint love_profiles_display_name_length check (char_length(trim(display_name)) between 1 and 60)
);

create or replace function public.love_sync_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  v_name := left(trim(coalesce(
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Foydalanuvchi'
  )), 60);
  insert into public.love_profiles(user_id, display_name)
  values (new.id, v_name)
  on conflict (user_id) do update
    set display_name = excluded.display_name,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists love_auth_profile_sync on auth.users;
create trigger love_auth_profile_sync
  after insert or update on auth.users
  for each row execute function public.love_sync_profile_from_auth();

-- Backfill all accounts already registered in this Supabase project.
insert into public.love_profiles(user_id, display_name)
select
  u.id,
  left(trim(coalesce(
    nullif(u.raw_user_meta_data ->> 'display_name', ''),
    nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
    'Foydalanuvchi'
  )), 60)
from auth.users u
on conflict (user_id) do nothing;

alter table public.love_profiles enable row level security;

create or replace function public.love_can_view_profile(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_user_id = auth.uid()
    or exists (
      select 1
      from public.couple_members mine
      join public.couple_members theirs on theirs.couple_id = mine.couple_id
      where mine.user_id = auth.uid()
        and theirs.user_id = p_user_id
    );
$$;
revoke all on function public.love_can_view_profile(uuid) from public;
grant execute on function public.love_can_view_profile(uuid) to authenticated;

drop policy if exists "love profiles visible to self and partner" on public.love_profiles;
create policy "love profiles visible to self and partner"
  on public.love_profiles for select to authenticated
  using (public.love_can_view_profile(user_id));

drop policy if exists "users update own love profile" on public.love_profiles;
create policy "users update own love profile"
  on public.love_profiles for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select, update on public.love_profiles to authenticated;

-- Keep older project variants compatible.
alter table public.comments add column if not exists author_name text not null default 'Foydalanuvchi';

-- Never trust a name submitted by the browser for a comment.
create or replace function public.love_set_comment_author_name()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null then
    new.user_id := auth.uid();
  end if;
  select p.display_name into new.author_name
  from public.love_profiles p
  where p.user_id = new.user_id;
  if new.author_name is null or trim(new.author_name) = '' then
    new.author_name := 'Foydalanuvchi';
  end if;
  return new;
end;
$$;

drop trigger if exists love_comments_author_name on public.comments;
create trigger love_comments_author_name
  before insert or update on public.comments
  for each row execute function public.love_set_comment_author_name();

-- Correct names on historical comments wherever the author account is known.
update public.comments c
set author_name = p.display_name
from public.love_profiles p
where p.user_id = c.user_id
  and c.author_name is distinct from p.display_name;

notify pgrst, 'reload schema';
