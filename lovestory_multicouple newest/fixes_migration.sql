-- LoveStory: username bandligini ro'yxatdan o'tishdan OLDIN tekshirish.
-- Faqat true/false qaytaradi; email yoki boshqa ma'lumot oshkor qilinmaydi.
create or replace function public.love_username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
    select 1 from public.love_login_identities
    where lower(username) = lower(trim(p_username))
  );
$$;
revoke all on function public.love_username_available(text) from public;
grant execute on function public.love_username_available(text) to anon, authenticated;
notify pgrst, 'reload schema';
