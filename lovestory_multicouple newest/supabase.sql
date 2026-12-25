-- LOVESTORY MULTI-COUPLE MIGRATION
-- Avval Supabase Dashboard -> SQL Editor -> New query ichida to'liq ishga tushiring.
-- Eski memories/comments/storage fayllari o'chirilmaydi.

create extension if not exists pgcrypto;

create table if not exists public.couples (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  partner_one_name text not null,
  partner_two_name text not null,
  start_date date not null,
  story text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.couple_members (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null unique references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','member')),
  joined_at timestamptz not null default now(),
  unique(couple_id,user_id)
);

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  code text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null default (now() + interval '7 days'),
  used_at timestamptz,
  used_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.memories add column if not exists couple_id uuid references public.couples(id) on delete cascade;

-- Eski ma'lumotlar egasining akkauntiga bitta tarixiy juftlik biriktiriladi.
-- Shu sababli avvalgi Fazliddin & Muslima xotiralari saqlanadi.
insert into public.couples(owner_id, partner_one_name, partner_two_name, start_date, story)
select distinct m.user_id, 'Fazliddin', 'Muslima', date '2026-12-07',
       'Bizning hikoyamiz. Avvalgi xotiralarimiz shu yerda saqlanadi.'
from public.memories m
where m.user_id is not null
on conflict (owner_id) do nothing;

insert into public.couple_members(couple_id,user_id,role)
select c.id,c.owner_id,'owner'
from public.couples c
on conflict (user_id) do nothing;

update public.memories m
set couple_id = c.id
from public.couples c
where c.owner_id = m.user_id and m.couple_id is null;

create index if not exists memories_couple_date_idx
  on public.memories(couple_id,memory_date desc);
create index if not exists comments_memory_created_idx
  on public.comments(memory_id,created_at);
create index if not exists couple_members_couple_idx
  on public.couple_members(couple_id);

alter table public.couples enable row level security;
alter table public.couple_members enable row level security;
alter table public.invitations enable row level security;
alter table public.memories enable row level security;
alter table public.comments enable row level security;

create or replace function public.is_love_couple_member(p_couple_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.couple_members
    where couple_id = p_couple_id and user_id = auth.uid()
  );
$$;
revoke all on function public.is_love_couple_member(uuid) from public;
grant execute on function public.is_love_couple_member(uuid) to authenticated;

-- Eski keng ruxsatli policies olib tashlanadi: aks holda boshqa juftliklar ko'rinib qolishi mumkin.
drop policy if exists "authenticated can read memories" on public.memories;
drop policy if exists "authenticated can add memories" on public.memories;
drop policy if exists "owners can delete own memories" on public.memories;
drop policy if exists "authenticated can read comments" on public.comments;
drop policy if exists "authenticated can add comments" on public.comments;
drop policy if exists "owners can delete own comments" on public.comments;

drop policy if exists "couple members read couples" on public.couples;
drop policy if exists "couple members read membership" on public.couple_members;
drop policy if exists "couple members read memories" on public.memories;
drop policy if exists "couple members add memories" on public.memories;
drop policy if exists "couple members delete memories" on public.memories;
drop policy if exists "couple members read comments" on public.comments;
drop policy if exists "couple members add comments" on public.comments;
drop policy if exists "couple members delete comments" on public.comments;
drop policy if exists "couple members read invitations" on public.invitations;

create policy "couple members read couples" on public.couples
for select to authenticated
using (public.is_love_couple_member(couples.id));

create policy "couple members read membership" on public.couple_members
for select to authenticated
using (user_id = auth.uid() or public.is_love_couple_member(couple_members.couple_id));

create policy "couple members read memories" on public.memories
for select to authenticated
using (public.is_love_couple_member(memories.couple_id));

create policy "couple members add memories" on public.memories
for insert to authenticated
with check (
  user_id = auth.uid()
  and public.is_love_couple_member(memories.couple_id)
);

create policy "couple members delete memories" on public.memories
for delete to authenticated
using (public.is_love_couple_member(memories.couple_id));

create policy "couple members read comments" on public.comments
for select to authenticated
using (exists (
  select 1 from public.memories m
  where m.id = comments.memory_id and public.is_love_couple_member(m.couple_id)
));

create policy "couple members add comments" on public.comments
for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.memories m
    where m.id = comments.memory_id and public.is_love_couple_member(m.couple_id)
  )
);

create policy "couple members delete comments" on public.comments
for delete to authenticated
using (user_id = auth.uid());

create policy "couple members read invitations" on public.invitations
for select to authenticated
using (public.is_love_couple_member(invitations.couple_id));

-- SECURITY DEFINER RPC: foydalanuvchi faqat o'zi uchun juftlik yaratadi.
create or replace function public.create_love_couple(
  p_partner_one_name text,
  p_partner_two_name text,
  p_start_date date,
  p_story text default ''
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_couple uuid;
begin
  if v_user is null then raise exception 'Avval tizimga kiring.'; end if;
  if exists (select 1 from couple_members where user_id = v_user) then
    raise exception 'Siz allaqachon bir juftlikka biriktirilgansiz.';
  end if;
  if length(trim(coalesce(p_partner_one_name,''))) = 0
     or length(trim(coalesce(p_partner_two_name,''))) = 0 then
    raise exception 'Ikkala ismni ham kiriting.';
  end if;
  insert into couples(owner_id,partner_one_name,partner_two_name,start_date,story)
  values(v_user,left(trim(p_partner_one_name),60),left(trim(p_partner_two_name),60),p_start_date,left(coalesce(p_story,''),1200))
  returning id into v_couple;
  insert into couple_members(couple_id,user_id,role) values(v_couple,v_user,'owner');
  return v_couple;
end;
$$;

create or replace function public.create_love_invitation(p_couple_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_code text;
  v_count integer;
begin
  if v_user is null then raise exception 'Avval tizimga kiring.'; end if;
  if not exists(select 1 from couple_members where couple_id=p_couple_id and user_id=v_user) then
    raise exception 'Bu juftlikka ruxsatingiz yo‘q.';
  end if;
  select count(*) into v_count from couple_members where couple_id=p_couple_id;
  if v_count >= 2 then raise exception 'Bu juftlikda allaqachon ikki a’zo bor.'; end if;
  select code into v_code from invitations
  where couple_id=p_couple_id and used_at is null and expires_at > now()
  order by created_at desc limit 1;
  if v_code is not null then return v_code; end if;
  v_code := upper(substr(encode(gen_random_bytes(8),'hex'),1,10));
  insert into invitations(couple_id,code,created_by,expires_at)
  values(p_couple_id,v_code,v_user,now()+interval '7 days');
  return v_code;
end;
$$;

create or replace function public.accept_love_invitation(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_inv invitations%rowtype;
  v_count integer;
begin
  if v_user is null then raise exception 'Avval tizimga kiring.'; end if;
  if exists(select 1 from couple_members where user_id=v_user) then
    raise exception 'Siz allaqachon juftlikka biriktirilgansiz.';
  end if;
  select * into v_inv from invitations
  where code=upper(trim(p_code)) and used_at is null and expires_at > now()
  order by created_at desc limit 1 for update;
  if not found then raise exception 'Taklif kodi noto‘g‘ri, ishlatilgan yoki muddati tugagan.'; end if;
  select count(*) into v_count from couple_members where couple_id=v_inv.couple_id;
  if v_count >= 2 then raise exception 'Bu juftlik to‘liq.'; end if;
  insert into couple_members(couple_id,user_id,role) values(v_inv.couple_id,v_user,'member');
  update invitations set used_at=now(),used_by=v_user where id=v_inv.id;
  return v_inv.couple_id;
end;
$$;

revoke all on function public.create_love_couple(text,text,date,text) from public;
revoke all on function public.create_love_invitation(uuid) from public;
revoke all on function public.accept_love_invitation(text) from public;
grant execute on function public.create_love_couple(text,text,date,text) to authenticated;
grant execute on function public.create_love_invitation(uuid) to authenticated;
grant execute on function public.accept_love_invitation(text) to authenticated;

-- Private Storage: faqat couple a'zolari tegishli memory faylini ko'ra oladi.
drop policy if exists "authenticated can view love media" on storage.objects;
drop policy if exists "authenticated can upload love media" on storage.objects;
drop policy if exists "owners can delete love media" on storage.objects;
drop policy if exists "couple members read love media" on storage.objects;
drop policy if exists "couple members upload love media" on storage.objects;
drop policy if exists "couple members delete love media" on storage.objects;

create policy "couple members read love media" on storage.objects
for select to authenticated
using (
  bucket_id='love-media' and exists (
    select 1 from public.memories m
    where m.file_path=storage.objects.name and public.is_love_couple_member(m.couple_id)
  )
);

create policy "couple members upload love media" on storage.objects
for insert to authenticated
with check (
  bucket_id='love-media'
  and (storage.foldername(name))[1]=auth.uid()::text
  and public.is_love_couple_member(((storage.foldername(name))[2])::uuid)
);

create policy "couple members delete love media" on storage.objects
for delete to authenticated
using (
  bucket_id='love-media' and exists (
    select 1 from public.memories m
    where m.file_path=storage.objects.name and public.is_love_couple_member(m.couple_id)
  )
);

-- Eski izohlar author_name ustunini saqlab qoladi.
alter table public.comments add column if not exists author_name text not null default 'Noma''lum';

-- Eslatma: eski xotiralar egasining juftligiga biriktiriladi.
-- Agar eski loyihada xotiralar bo'lmasa, legacy juftlik avtomatik yaratilmaydi.
