-- LoveStory private story features: milestones, letters, special dates.
-- Run AFTER multicouple_migration.sql (and preferably super_admin_features_migration.sql).
-- Additive only: existing couples, memories, comments, and storage files are kept.

create table if not exists public.love_milestones (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null,
  story text not null default '',
  milestone_date date not null,
  photo_path text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint love_milestones_title_len check (char_length(trim(title)) between 1 and 120),
  constraint love_milestones_story_len check (char_length(story) <= 4000)
);

create table if not exists public.love_letters (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null default '',
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  constraint love_letters_title_len check (char_length(trim(title)) between 1 and 120),
  constraint love_letters_body_len check (char_length(trim(body)) between 1 and 8000)
);

create table if not exists public.love_special_dates (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null,
  event_date date not null,
  kind text not null default 'custom' check (kind in ('anniversary','birthday','custom')),
  yearly boolean not null default true,
  created_at timestamptz not null default now(),
  constraint love_special_dates_title_len check (char_length(trim(title)) between 1 and 120)
);

create index if not exists love_milestones_couple_date_idx on public.love_milestones(couple_id, milestone_date);
create index if not exists love_letters_couple_created_idx on public.love_letters(couple_id, created_at desc);
create index if not exists love_special_dates_couple_idx on public.love_special_dates(couple_id, event_date);

alter table public.love_milestones enable row level security;
alter table public.love_letters enable row level security;
alter table public.love_special_dates enable row level security;

revoke all on public.love_milestones from anon, authenticated;
revoke all on public.love_letters from anon, authenticated;
revoke all on public.love_special_dates from anon, authenticated;
grant select, insert, update, delete on public.love_milestones to authenticated;
grant select, insert, update, delete on public.love_letters to authenticated;
grant select, insert, update, delete on public.love_special_dates to authenticated;

drop policy if exists "couple members read milestones" on public.love_milestones;
drop policy if exists "couple members add milestones" on public.love_milestones;
drop policy if exists "couple members update milestones" on public.love_milestones;
drop policy if exists "couple members delete milestones" on public.love_milestones;
create policy "couple members read milestones" on public.love_milestones
for select to authenticated using (public.is_love_couple_member(couple_id));
create policy "couple members add milestones" on public.love_milestones
for insert to authenticated with check (created_by = auth.uid() and public.is_love_couple_member(couple_id));
create policy "couple members update milestones" on public.love_milestones
for update to authenticated using (public.is_love_couple_member(couple_id))
with check (public.is_love_couple_member(couple_id));
create policy "couple members delete milestones" on public.love_milestones
for delete to authenticated using (public.is_love_couple_member(couple_id));

drop policy if exists "couple members read letters" on public.love_letters;
drop policy if exists "couple members add letters" on public.love_letters;
drop policy if exists "couple members delete letters" on public.love_letters;
create policy "couple members read letters" on public.love_letters
for select to authenticated using (public.is_love_couple_member(couple_id));
create policy "couple members add letters" on public.love_letters
for insert to authenticated with check (author_id = auth.uid() and public.is_love_couple_member(couple_id));
create policy "couple members delete letters" on public.love_letters
for delete to authenticated using (author_id = auth.uid() and public.is_love_couple_member(couple_id));

drop policy if exists "couple members read special dates" on public.love_special_dates;
drop policy if exists "couple members add special dates" on public.love_special_dates;
drop policy if exists "couple members delete special dates" on public.love_special_dates;
create policy "couple members read special dates" on public.love_special_dates
for select to authenticated using (public.is_love_couple_member(couple_id));
create policy "couple members add special dates" on public.love_special_dates
for insert to authenticated with check (created_by = auth.uid() and public.is_love_couple_member(couple_id));
create policy "couple members delete special dates" on public.love_special_dates
for delete to authenticated using (public.is_love_couple_member(couple_id));

-- Allow couple members to read files stored under user_id/couple_id/...
drop policy if exists "couple members read love media" on storage.objects;
create policy "couple members read love media" on storage.objects
for select to authenticated
using (
  bucket_id = 'love-media' and (
    exists (
      select 1 from public.memories m
      where m.file_path = storage.objects.name and public.is_love_couple_member(m.couple_id)
    )
    or (
      (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and public.is_love_couple_member(((storage.foldername(name))[2])::uuid)
    )
  )
);

notify pgrst, 'reload schema';
