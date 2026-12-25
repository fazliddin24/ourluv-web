# LoveStory — Username + email autentifikatsiyasi (Node.js siz)

Ushbu yangilanish mavjud LoveStory loyihasining ustiga qo‘shiladi. `memories`, `comments`, `couples`, `couple_members`, e’lonlar, admin jadvallari va Auth foydalanuvchilari o‘chirilmaydi.

## Yangi autentifikatsiya

- Ro‘yxatdan o‘tish: to‘liq ism, username, email va parol.
- Kirish: username yoki email + parol.
- Username: 3–24 belgi, faqat kichik lotin harflari, raqam va `_`.
- Email tasdiqlanmaguncha login amalga oshmaydi.
- Eski akkauntlar email orqali kirishda davom etadi.

## O‘rnatish — Node.js va terminal kerak emas

### 1. Zaxira nusxa oling

Supabase Dashboard → loyihangiz → Database → Backups. SQL o‘zgarishidan oldin backup oling.

### 2. Avval bazani tekshiring

Supabase Dashboard → SQL Editor → New query. Quyidagi SQL'ni kiriting va Run bosing:

```sql
select
  to_regclass('public.love_profiles') as profiles,
  to_regclass('public.couples') as couples,
  to_regclass('public.couple_members') as couple_members;
```

Uchala ustunda ham jadval nomi (NULL emas) chiqishi kerak. Agar birortasi `NULL` bo‘lsa yoki xatolik chiqsa, shu yerda to‘xtang — migratsiyani ishga tushirmang. Avval mavjud baza holatini aniqlash kerak.

### 3. Username migratsiyasini bajaring

1. ZIP ichidagi `username_auth_migration.sql` faylini Notepad yoki VS Code'da oching.
2. Ichidagi barcha SQL kodni nusxalang.
3. Supabase → SQL Editor → New query oynasiga joylashtiring.
4. Run bosing.
5. Xatolik chiqsa, qayta-qayta Run bosmang; xatolik matnini saqlab qo‘ying.

**Muhim:** bu migratsiya `love_profiles` jadvali hamda avval bajarilgan `multicouple_migration.sql` va `profile_names_migration.sql` ga tayanadi. Eski migratsiyalarni qaytadan ishga tushirmang.

### 4. Edge Function uchun maxfiy kalitni kiriting

1. Supabase Dashboard'da loyihangizni oching.
2. Edge Functions bo‘limiga kiring.
3. Secrets (yoki Manage secrets) bo‘limini oching.
4. Yangi secret qo‘shing:
   - Name: `SUPABASE_SERVICE_ROLE_KEY`
   - Value: Project Settings → API bo‘limidagi `service_role` secret key.
5. Saqlang.

Agar loyiha interfeysida `SUPABASE_URL` yoki `SUPABASE_ANON_KEY` avtomatik muhit o‘zgaruvchilari sifatida mavjud bo‘lmasa, ularni ham tegishli qiymatlari bilan Edge Function secrets ichiga qo‘shing. Odatda Supabase bu ikkisini Edge Function muhitida o‘zi taqdim etadi.

**XAVFSIZLIK:** `service_role` kalitini hech kimga yubormang, skrinshotda ko‘rsatmang va `index.html`, `app.js`, Netlify yoki GitHub'ga joylamang. U faqat Supabase server-side secret bo‘lib qolishi kerak.

### 5. Edge Function'ni Dashboard orqali yarating

1. Supabase → Edge Functions bo‘limini oching.
2. **Deploy a new function** yoki **Create function** tugmasini bosing.
3. Dashboard editor / **Via Editor** usulini tanlang.
4. Function nomini aynan `username_login` deb kiriting.
5. ZIP ichidagi `supabase/functions/username_login/index.ts` faylini oching.
6. Undagi barcha kodni nusxalab, Dashboard editor'dagi `index.ts` fayliga joylashtiring.
7. Function sozlamalarida JWT verification'ni o‘chiring (`verify_jwt = false`). Bu login endpointi uchun zarur, chunki hali tizimga kirmagan foydalanuvchida JWT bo‘lmaydi.
8. **Deploy** tugmasini bosing.

Agar Dashboard editor'da JWT verification sozlamasi ko‘rinmasa, deploydan keyin Function details/settings ichidan tekshiring. `username_login` uchun JWT tekshiruvi o‘chiq bo‘lishi kerak. Function faqat POST login so‘rovlarini qabul qiladi; username/email xaritasini service role orqali o‘qiydi va urinishlarni cheklaydi.

### 6. Email tasdiqlashni tekshiring

Supabase → Authentication → Providers → Email bo‘limida **Confirm email** yoqilgan bo‘lsin.

Authentication → URL Configuration bo‘limida Netlify saytingiz manzilini Site URL sifatida kiriting va tasdiqlashdan qaytish manzilini Redirect URLs ro‘yxatiga qo‘shing. Netlify domeningizni aniq kiriting.

### 7. Saytni Netlify'ga joylang

1. ZIP faylni kompyuterga yuklab, Extract qiling.
2. `lovestory_multicouple real` papkasini oching.
3. Shu papkaning ichidagi barcha sayt fayllarini birga Netlify'ga deploy qiling: `index.html`, `app.js`, `style.css`, `favicon.png`, `admin.html`, `admin.js`, `admin.css` va qolgan kerakli fayllar.
4. Faqat bitta HTML yoki JS faylni emas, to‘liq loyiha papkasini deploy qiling.

### 8. Yakuniy sinov

Avval test akkaunt bilan tekshiring:

1. Yangi foydalanuvchi yarating.
2. Emailga kelgan tasdiqlash havolasini bosing.
3. Username + parol bilan kiring.
4. Chiqib, email + parol bilan ham kirishni tekshiring.
5. Eski akkaunt bilan email orqali kirishni tekshiring.
6. Xotiralar, juftliklar, izohlar va admin bo‘limi saqlanganini tekshiring.

## Nimalar saqlanadi?

- Mavjud foydalanuvchilar va ularning Auth akkauntlari.
- Xotiralar, izohlar, juftliklar va a’zoliklar.
- E’lonlar va admin sozlamalari.
- Eski foydalanuvchilar email bilan kira oladi.

Eski akkauntlarga ichki texnik username avtomatik yaratiladi (`user_...`); bu yangilanishda eski foydalanuvchiga username tanlash/tahrirlash sahifasi qo‘shilmagan.

## Muhim tekshiruv chegarasi

Bu paketdagi fayllar tayyorlangan, ammo sizning Supabase yoki Netlify loyihangizga men tomondan deploy qilinmagan. Jonli muhitda ishlashini yuqoridagi bosqichlarni bajarganingizdan keyin test akkaunt bilan tekshirish zarur.
