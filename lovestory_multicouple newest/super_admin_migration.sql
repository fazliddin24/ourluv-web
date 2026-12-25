-- LoveStory Super Admin + first-party analytics
-- Run this file once in Supabase SQL Editor after confirming the project URL.

create table if not exists public.love_super_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
revoke all on public.love_super_admins from anon, authenticated;
alter table public.love_super_admins enable row level security;
-- Only the project owner (SQL editor/service role) can assign or remove Super Admins.
insert into public.love_super_admins(user_id)
values ('a6f158cd-d11c-4829-be3a-36b0e9da03b1'::uuid)
on conflict (user_id) do nothing;

create table if not exists public.love_site_visitors (
  visitor_key text primary key,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create table if not exists public.love_user_activity (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_seen_at timestamptz not null default now()
);
revoke all on public.love_site_visitors from anon, authenticated;
revoke all on public.love_user_activity from anon, authenticated;
alter table public.love_site_visitors enable row level security;
alter table public.love_user_activity enable row level security;

create or replace function public.love_is_super_admin()
returns boolean language sql stable security definer
set search_path = public, auth
as $$ select exists(select 1 from public.love_super_admins where user_id=auth.uid()); $$;
revoke all on function public.love_is_super_admin() from public;
grant execute on function public.love_is_super_admin() to authenticated;

create or replace function public.record_love_visitor(p_visitor_key text)
returns void language plpgsql security definer
set search_path = public
as $$
begin
  if p_visitor_key is null or length(p_visitor_key) < 16 or length(p_visitor_key) > 80 then return; end if;
  insert into public.love_site_visitors(visitor_key) values(p_visitor_key)
  on conflict(visitor_key) do update set last_seen_at=now();
end; $$;
revoke all on function public.record_love_visitor(text) from public;
grant execute on function public.record_love_visitor(text) to anon, authenticated;

create or replace function public.record_love_activity()
returns void language plpgsql security definer
set search_path = public
as $$
begin
  if auth.uid() is null then return; end if;
  insert into public.love_user_activity(user_id,last_seen_at) values(auth.uid(),now())
  on conflict(user_id) do update set last_seen_at=now();
end; $$;
revoke all on function public.record_love_activity() from public;
grant execute on function public.record_love_activity() to authenticated;

create or replace function public.love_admin_dashboard()
returns jsonb language plpgsql security definer
set search_path = public, auth
as $$
declare result jsonb;
begin
  if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then
    return jsonb_build_object('is_super_admin',false);
  end if;
  select jsonb_build_object(
    'is_super_admin',true,
    'stats',jsonb_build_object(
      'active_users',(select count(*) from public.love_user_activity where last_seen_at > now()-interval '2 minutes'),
      'today_visitors',(select count(*) from public.love_site_visitors where last_seen_at >= date_trunc('day',now())),
      'total_visitors',(select count(*) from public.love_site_visitors),
      'total_users',(select count(*) from auth.users),
      'total_couples',(select count(*) from public.couples),
      'total_memories',(select count(*) from public.memories)
    ),
    'users',(select coalesce(jsonb_agg(x order by x->>'created_at' desc),'[]'::jsonb) from (
      select jsonb_build_object('email',u.email,'created_at',u.created_at,'last_sign_in_at',u.last_sign_in_at) as x
      from auth.users u order by u.created_at desc limit 20
    ) q),
    'couples',(select coalesce(jsonb_agg(x order by x->>'created_at' desc),'[]'::jsonb) from (
      select jsonb_build_object('partner_one_name',c.partner_one_name,'partner_two_name',c.partner_two_name,'created_at',c.created_at,
        'member_count',(select count(*) from public.couple_members cm where cm.couple_id=c.id)) as x
      from public.couples c order by c.created_at desc limit 20
    ) q)
  ) into result;
  return result;
end; $$;
revoke all on function public.love_admin_dashboard() from public;
grant execute on function public.love_admin_dashboard() to authenticated;

-- Security note: this dashboard is read-only in this first release. No client-side
-- service_role key is used. Assigning Super Admins is intentionally SQL-editor only.
