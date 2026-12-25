-- LoveStory: multilingual admin announcements (UZ / EN / RU)
-- Run AFTER super_admin_features_migration.sql.
-- Adds translated copies without deleting existing announcements.

alter table public.love_announcements
  add column if not exists translations jsonb not null default '{}'::jsonb;

-- Replace the old two-argument publisher with a version that stores translations.
drop function if exists public.love_admin_publish_announcement(text,text);

create or replace function public.love_admin_publish_announcement(
  p_title text,
  p_body text,
  p_translations jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public, auth
as $$
declare new_id uuid;
begin
  if not exists(select 1 from public.love_super_admins where user_id=auth.uid()) then
    raise exception 'Super Admin ruxsati kerak.';
  end if;
  if length(trim(coalesce(p_title,'')))=0 or length(trim(coalesce(p_body,'')))=0 then
    raise exception 'Sarlavha va matnni kiriting.';
  end if;
  if jsonb_typeof(coalesce(p_translations,'{}'::jsonb)) <> 'object' then
    raise exception 'Tarjima ma’lumotlari noto‘g‘ri formatda.';
  end if;

  insert into public.love_announcements(title,body,translations,created_by)
  values (
    left(trim(p_title),120),
    left(trim(p_body),2000),
    coalesce(p_translations,'{}'::jsonb),
    auth.uid()
  ) returning id into new_id;

  perform public.love_admin_log(
    'announcement_published', null, new_id::text,
    jsonb_build_object('title',left(trim(p_title),120),'translated_languages',jsonb_build_array('uz','en','ru'))
  );
  return new_id;
end;
$$;
revoke all on function public.love_admin_publish_announcement(text,text,jsonb) from public;
grant execute on function public.love_admin_publish_announcement(text,text,jsonb) to authenticated;

create or replace function public.love_get_announcements()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id',id,
        'title',title,
        'body',body,
        'translations',translations,
        'created_at',created_at
      ) order by created_at desc
    ),
    '[]'::jsonb
  )
  from public.love_announcements
  where is_active=true and created_at > now()-interval '30 days';
$$;
revoke all on function public.love_get_announcements() from public;
grant execute on function public.love_get_announcements() to anon, authenticated;

notify pgrst, 'reload schema';
