-- LoveStory Super Admin v2: user moderation, couple overview, announcements, audit log.
-- Run AFTER multicouple_migration.sql and super_admin_migration.sql.
-- This migration is additive. It does not delete users, couples, memories, or storage files.

create table if not exists public.love_user_blocks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  reason text not null default '',
  blocked_at timestamptz not null default now(),
  blocked_by uuid references auth.users(id) on delete set null
);
create table if not exists public.love_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);
create table if not exists public.love_admin_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_user_id uuid,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists love_admin_logs_created_idx on public.love_admin_logs(created_at desc);
create index if not exists love_announcements_active_idx on public.love_announcements(is_active,created_at desc);

alter table public.love_user_blocks enable row level security;
alter table public.love_announcements enable row level security;
alter table public.love_admin_logs enable row level security;
revoke all on public.love_user_blocks from anon, authenticated;
revoke all on public.love_announcements from anon, authenticated;
revoke all on public.love_admin_logs from anon, authenticated;

create or replace function public.love_is_user_blocked()
returns boolean language sql stable security definer
set search_path = public, auth
as $$ select auth.uid() is not null and exists(select 1 from public.love_user_blocks b where b.user_id=auth.uid()); $$;
revoke all on function public.love_is_user_blocked() from public;
grant execute on function public.love_is_user_blocked() to authenticated;

-- Blocked accounts cannot access couple-scoped records through the standard RLS helper.
create or replace function public.is_love_couple_member(p_couple_id uuid)
returns boolean language sql stable security definer
set search_path = public, auth
as $$
  select auth.uid() is not null
    and not exists(select 1 from public.love_user_blocks b where b.user_id=auth.uid())
    and exists(select 1 from public.couple_members cm where cm.couple_id=p_couple_id and cm.user_id=auth.uid());
$$;
revoke all on function public.is_love_couple_member(uuid) from public;
grant execute on function public.is_love_couple_member(uuid) to authenticated;

-- Replace self-membership policy too: blocked accounts must not read their membership row.
drop policy if exists "couple members read membership" on public.couple_members;
create policy "couple members read membership" on public.couple_members
for select to authenticated
using (not public.love_is_user_blocked() and (user_id=auth.uid() or public.is_love_couple_member(couple_members.couple_id)));

-- Blocked accounts cannot delete their own comments while signed in.
drop policy if exists "couple members delete comments" on public.comments;
create policy "couple members delete comments" on public.comments
for delete to authenticated
using (not public.love_is_user_blocked() and user_id=auth.uid());

-- Existing invitation RPC also checks the block table.
create or replace function public.create_love_invitation(p_couple_id uuid)
returns text language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_code text; v_count integer;
begin
 if v_user is null then raise exception 'Avval tizimga kiring.'; end if;
 if exists(select 1 from public.love_user_blocks where user_id=v_user) then raise exception 'Hisobingiz vaqtincha cheklangan. Admin bilan bog‘laning.'; end if;
 if not exists(select 1 from public.couple_members where couple_id=p_couple_id and user_id=v_user) then raise exception 'Bu juftlikka ruxsatingiz yo‘q.'; end if;
 select count(*) into v_count from public.couple_members where couple_id=p_couple_id;
 if v_count>=2 then raise exception 'Bu juftlikda allaqachon ikki a’zo bor.'; end if;
 select code into v_code from public.invitations where couple_id=p_couple_id and used_at is null and expires_at>now() order by created_at desc limit 1;
 if v_code is not null then return v_code; end if;
 v_code:=upper(substr(encode(gen_random_bytes(8),'hex'),1,10));
 insert into public.invitations(couple_id,code,created_by,expires_at) values(p_couple_id,v_code,v_user,now()+interval '7 days');
 return v_code;
end; $$;
revoke all on function public.create_love_invitation(uuid) from public;
grant execute on function public.create_love_invitation(uuid) to authenticated;

-- Admin-only logging helper.
create or replace function public.love_admin_log(p_action text,p_target_user_id uuid default null,p_target_id text default null,p_details jsonb default '{}'::jsonb)
returns void language plpgsql security definer set search_path=public,auth as $$
begin
  if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then raise exception 'Super Admin ruxsati kerak.'; end if;
  insert into public.love_admin_logs(actor_id,action,target_user_id,target_id,details)
  values(auth.uid(),left(coalesce(p_action,'unknown'),80),p_target_user_id,left(p_target_id,160),coalesce(p_details,'{}'::jsonb));
end; $$;
revoke all on function public.love_admin_log(text,uuid,text,jsonb) from public;
grant execute on function public.love_admin_log(text,uuid,text,jsonb) to authenticated;

create or replace function public.love_admin_users(p_search text default '')
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare result jsonb;
begin
 if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then raise exception 'Super Admin ruxsati kerak.'; end if;
 select coalesce(jsonb_agg(x order by (x->>'created_at') desc),'[]'::jsonb) into result from (
   select jsonb_build_object('id',u.id,'email',u.email,'created_at',u.created_at,'last_sign_in_at',u.last_sign_in_at,
     'blocked',exists(select 1 from public.love_user_blocks b where b.user_id=u.id),
     'block_reason',(select b.reason from public.love_user_blocks b where b.user_id=u.id),
     'couple_id',(select cm.couple_id from public.couple_members cm where cm.user_id=u.id limit 1)) x
   from auth.users u
   where coalesce(p_search,'')='' or u.email ilike '%'||p_search||'%' or u.id::text ilike '%'||p_search||'%'
   order by u.created_at desc limit 100
 ) q;
 return result;
end; $$;
revoke all on function public.love_admin_users(text) from public;
grant execute on function public.love_admin_users(text) to authenticated;

create or replace function public.love_admin_couples()
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare result jsonb;
begin
 if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then raise exception 'Super Admin ruxsati kerak.'; end if;
 select coalesce(jsonb_agg(x order by (x->>'created_at') desc),'[]'::jsonb) into result from (
  select jsonb_build_object('id',c.id,'partner_one_name',c.partner_one_name,'partner_two_name',c.partner_two_name,
   'created_at',c.created_at,'start_date',c.start_date,'story',c.story,
   'members',(select coalesce(jsonb_agg(jsonb_build_object('user_id',cm.user_id,'email',u.email,'role',cm.role)),'[]'::jsonb)
      from public.couple_members cm left join auth.users u on u.id=cm.user_id where cm.couple_id=c.id),
   'memory_count',(select count(*) from public.memories m where m.couple_id=c.id)) x
  from public.couples c order by c.created_at desc limit 200
 ) q;
 return result;
end; $$;
revoke all on function public.love_admin_couples() from public;
grant execute on function public.love_admin_couples() to authenticated;

create or replace function public.love_admin_set_user_block(p_user_id uuid,p_blocked boolean,p_reason text default '')
returns void language plpgsql security definer set search_path=public,auth as $$
begin
 if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then raise exception 'Super Admin ruxsati kerak.'; end if;
 if p_user_id=auth.uid() then raise exception 'O‘zingizni bloklay olmaysiz.'; end if;
 if exists(select 1 from public.love_super_admins where user_id=p_user_id) then raise exception 'Super Admin akkauntini bloklab bo‘lmaydi.'; end if;
 if p_blocked then
  insert into public.love_user_blocks(user_id,reason,blocked_by) values(p_user_id,left(coalesce(p_reason,''),500),auth.uid())
  on conflict(user_id) do update set reason=excluded.reason,blocked_at=now(),blocked_by=auth.uid();
  perform public.love_admin_log('user_blocked',p_user_id,null,jsonb_build_object('reason',left(coalesce(p_reason,''),500)));
 else
  delete from public.love_user_blocks where user_id=p_user_id;
  perform public.love_admin_log('user_unblocked',p_user_id,null,'{}'::jsonb);
 end if;
end; $$;
revoke all on function public.love_admin_set_user_block(uuid,boolean,text) from public;
grant execute on function public.love_admin_set_user_block(uuid,boolean,text) to authenticated;

create or replace function public.love_admin_publish_announcement(p_title text,p_body text)
returns uuid language plpgsql security definer set search_path=public,auth as $$
declare new_id uuid;
begin
 if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then raise exception 'Super Admin ruxsati kerak.'; end if;
 if length(trim(coalesce(p_title,'')))=0 or length(trim(coalesce(p_body,'')))=0 then raise exception 'Sarlavha va matnni kiriting.'; end if;
 insert into public.love_announcements(title,body,created_by) values(left(trim(p_title),120),left(trim(p_body),2000),auth.uid()) returning id into new_id;
 perform public.love_admin_log('announcement_published',null,new_id::text,jsonb_build_object('title',left(trim(p_title),120)));
 return new_id;
end; $$;
revoke all on function public.love_admin_publish_announcement(text,text) from public;
grant execute on function public.love_admin_publish_announcement(text,text) to authenticated;

create or replace function public.love_admin_delete_announcement(p_id uuid)
returns void language plpgsql security definer set search_path=public,auth as $$
begin
 if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then raise exception 'Super Admin ruxsati kerak.'; end if;
 delete from public.love_announcements where id=p_id;
 perform public.love_admin_log('announcement_deleted',null,p_id::text,'{}'::jsonb);
end; $$;
revoke all on function public.love_admin_delete_announcement(uuid) from public;
grant execute on function public.love_admin_delete_announcement(uuid) to authenticated;

create or replace function public.love_admin_recent_logs()
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare result jsonb;
begin
 if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then raise exception 'Super Admin ruxsati kerak.'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('action',l.action,'target_user_id',l.target_user_id,'target_id',l.target_id,'details',l.details,'created_at',l.created_at,'actor_email',u.email) order by l.created_at desc),'[]'::jsonb)
 into result from (select * from public.love_admin_logs order by created_at desc limit 100) l left join auth.users u on u.id=l.actor_id;
 return result;
end; $$;
revoke all on function public.love_admin_recent_logs() from public;
grant execute on function public.love_admin_recent_logs() to authenticated;

-- Public users can only read currently active announcements; writes remain RPC/admin-only.
create policy "read active love announcements" on public.love_announcements
for select to anon,authenticated using (is_active=true);

create or replace function public.love_get_announcements()
returns jsonb language sql stable security definer set search_path=public
as $$ select coalesce(jsonb_agg(jsonb_build_object('id',id,'title',title,'body',body,'created_at',created_at) order by created_at desc),'[]'::jsonb)
 from public.love_announcements where is_active=true and created_at > now()-interval '30 days'; $$;
revoke all on function public.love_get_announcements() from public;
grant execute on function public.love_get_announcements() to anon,authenticated;

-- Prevent blocked users from starting new couple flows even if they call RPCs directly.
create or replace function public.create_love_couple(p_partner_one_name text,p_partner_two_name text,p_start_date date,p_story text default '')
returns uuid language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_couple uuid;
begin
 if v_user is null then raise exception 'Avval tizimga kiring.'; end if;
 if exists(select 1 from public.love_user_blocks where user_id=v_user) then raise exception 'Hisobingiz vaqtincha cheklangan. Admin bilan bog‘laning.'; end if;
 if exists(select 1 from public.couple_members where user_id=v_user) then raise exception 'Siz allaqachon bir juftlikka biriktirilgansiz.'; end if;
 if length(trim(coalesce(p_partner_one_name,'')))=0 or length(trim(coalesce(p_partner_two_name,'')))=0 then raise exception 'Ikkala ismni ham kiriting.'; end if;
 insert into public.couples(owner_id,partner_one_name,partner_two_name,start_date,story)
 values(v_user,left(trim(p_partner_one_name),60),left(trim(p_partner_two_name),60),p_start_date,left(coalesce(p_story,''),1200)) returning id into v_couple;
 insert into public.couple_members(couple_id,user_id,role) values(v_couple,v_user,'owner'); return v_couple;
end; $$;
revoke all on function public.create_love_couple(text,text,date,text) from public;
grant execute on function public.create_love_couple(text,text,date,text) to authenticated;

create or replace function public.accept_love_invitation(p_code text)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_user uuid:=auth.uid(); v_inv public.invitations%rowtype; v_count integer;
begin
 if v_user is null then raise exception 'Avval tizimga kiring.'; end if;
 if exists(select 1 from public.love_user_blocks where user_id=v_user) then raise exception 'Hisobingiz vaqtincha cheklangan. Admin bilan bog‘laning.'; end if;
 if exists(select 1 from public.couple_members where user_id=v_user) then raise exception 'Siz allaqachon juftlikka biriktirilgansiz.'; end if;
 select * into v_inv from public.invitations where code=upper(trim(p_code)) and used_at is null and expires_at>now() order by created_at desc limit 1 for update;
 if not found then raise exception 'Taklif kodi noto‘g‘ri, ishlatilgan yoki muddati tugagan.'; end if;
 select count(*) into v_count from public.couple_members where couple_id=v_inv.couple_id;
 if v_count>=2 then raise exception 'Bu juftlik to‘liq.'; end if;
 insert into public.couple_members(couple_id,user_id,role) values(v_inv.couple_id,v_user,'member');
 update public.invitations set used_at=now(),used_by=v_user where id=v_inv.id; return v_inv.couple_id;
end; $$;
revoke all on function public.accept_love_invitation(text) from public;
grant execute on function public.accept_love_invitation(text) to authenticated;

-- Update dashboard with current counts; detailed lists are loaded through separate guarded RPCs.
create or replace function public.love_admin_dashboard()
returns jsonb language plpgsql security definer set search_path=public,auth as $$
declare result jsonb;
begin
 if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then return jsonb_build_object('is_super_admin',false); end if;
 select jsonb_build_object('is_super_admin',true,'stats',jsonb_build_object(
  'active_users',(select count(*) from public.love_user_activity where last_seen_at>now()-interval '2 minutes'),
  'today_visitors',(select count(*) from public.love_site_visitors where last_seen_at>=date_trunc('day',now())),
  'total_visitors',(select count(*) from public.love_site_visitors),
  'total_users',(select count(*) from auth.users),
  'total_couples',(select count(*) from public.couples),
  'total_memories',(select count(*) from public.memories))) into result;
 return result;
end; $$;
revoke all on function public.love_admin_dashboard() from public;
grant execute on function public.love_admin_dashboard() to authenticated;
