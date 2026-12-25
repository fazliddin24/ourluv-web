# LoveStory — ko‘p juftlikli MVP

Bu versiya avvalgi `Fazliddin & Muslima` loyihasining Supabase loyihasi va media bucket'ini davom ettiradi. Dizayn luxury emas: pushti, oq, qizil va qora aksentlar, suzib yuruvchi yurakchalar.

## Muhim: avval bazani migratsiya qiling

1. Supabase Dashboard → SQL Editor → New query.
2. `multicouple_migration.sql` (yoki xuddi shu mazmundagi `supabase.sql`) faylini to‘liq ochib, SQL Editor'ga joylashtiring.
3. Run bosing va muvaffaqiyatli tugaganini tekshiring.
4. Eski ma'lumotlarni o‘chirmang. Migratsiya `memories` yoki `comments` qatorlarini o‘chirmaydi.
5. Eski xotiralar mavjud bo‘lsa, ularning egasi uchun `Fazliddin & Muslima` nomli birinchi juftlik yaratiladi va eski xotiralar shu juftlikka bog‘lanadi.

> Tavsiya: SQL ishlatishdan oldin Supabase Database backup oling. Bu migratsiya eski umumiy RLS policies'ni olib tashlab, juftlik a'zoligiga asoslangan policies үүсгэнэ.

## Netlify'ga chiqarish

1. `index.html`, `style.css`, `app.js`, `multicouple_migration.sql`, `README.md` bir papkada bo‘lsin.
2. Netlify → saytingiz → Deploys.
3. Shu papkani manual deploy maydoniga tashlang.
4. Brauzerda `Ctrl + Shift + R` bosing.

Supabase URL va publishable key avvalgi loyihadan saqlangan. `service_role` kalitini hech qachon frontendga qo‘ymang.

## Foydalanuvchi oqimi

- Ochiq sahifada mehmon landing page, login va ro‘yxatdan o‘tish ko‘rinadi.
- Birinchi marta kirgan foydalanuvchi o‘z juftligini yaratadi yoki taklif kodini kiritadi.
- Juftlik yaratgan foydalanuvchiga 7 kunlik, bir martalik taklif kodi beriladi.
- Ikkinchi foydalanuvchi alohida email/parol bilan ro‘yxatdan o‘tadi va kodni qabul qiladi.
- Har bir juftlikda ko‘pi bilan 2 ta a'zo bo‘ladi.
- Har bir xotira `couple_id` bilan saqlanadi. Xotiralar, izohlar va private media RLS orqali juftlik a'zolariga cheklanadi.

## Eski Fazliddin & Muslima makoni

Eski `memories.user_id` qiymatlari bo‘yicha migratsiya bitta legacy couple yaratadi. Agar eski bazada xotiralar bo‘lmasa, legacy juftlik avtomatik yaratilmaydi. Mavjud media fayllarining storage path'lari o‘zgartirilmaydi; yangi fayllar `user_id/couple_id/file` ko‘rinishida saqlanadi.

Eski akkaunt hozircha legacy juftlikning birinchi a'zosi bo‘lib qoladi. Muslima yoki ikkinchi inson alohida akkaunt ochib, legacy juftlikning taklif kodini qabul qilishi kerak.

## Auth sozlamalari

Supabase Authentication → URL Configuration ichida Netlify domeningizni Site URL va Redirect URLs ro‘yxatiga qo‘shing. Email confirmation yoqilgan bo‘lsa, yangi foydalanuvchi emailini tasdiqlashi kerak.

## Hozirgi MVP imkoniyatlari

- To‘liq ism + username + email + parol orqali ro‘yxatdan o‘tish; username yoki email bilan login
- Juftlik yaratish: ismlar, sana, hikoya
- Bir martalik taklif kodi (7 kun)
- Har juftlikda ikki a'zogacha
- Surat, video, audio xotiralar (50 MB gacha)
- Xotiralarga Fazliddin/Muslima emas, aynan juftlikdagi ismlar bilan izoh
- Private Storage signed URL
- Responsive pushti/oq/qizil dizayn va floating hearts
- Rasm lightbox, keyingi/oldingi xotira

## Hozircha kiritilmagan

- PLUS tarif va to‘lov
- Parolni tiklash UI
- Juftlikni tark etish yoki a'zoni almashtirish
- Xotirani tahrirlash/o‘chirish UI
- Public shareable love story sahifalari

Bu MVP. Netlify'ga chiqarishdan oldin migratsiyani Supabase'da bajaring. Migratsiya va RLS'ni avval test juftlik/akkauntlar bilan tekshirish tavsiya qilinadi.


## Super Admin panel (yangi)

1. Supabase SQL Editor'da `super_admin_migration.sql` faylini bir marta ishga tushiring. U faqat quyidagi Auth User ID'ni Super Admin qilib belgilaydi: `598e4718-b4d3-4e1d-8721-d1a7608a0955`.
2. `index.html`, `style.css`, `app.js`, `favicon.png`, `admin.html`, `admin.css`, `admin.js` fayllarini birga deploy qiling.
3. LoveStory hisobingiz bilan tizimga kirib, `https://SAYT-DOMENINGIZ/admin.html` manzilini oching.
4. Admin panelga faqat yuqoridagi UUID'ga mos Auth hisobi kira oladi. Boshqa hisoblar dashboard ma'lumotlarini RPC orqali ololmaydi.

Analitika izohi: tashrifchilar localStorage'da yaratilgan tasodifiy brauzer ID'si bo'yicha sanaladi; bu aniq insonlar soni emas. Brauzer ma'lumotlari o'chirilsa yoki boshqa qurilma ishlatilsa, alohida tashrifchi bo'lib sanalishi mumkin. Faol foydalanuvchi — oxirgi 2 daqiqada heartbeat yuborgan, tizimga kirgan foydalanuvchi.

Admin panelning bu birinchi versiyasi statistikani va oxirgi foydalanuvchi/juftliklar ro'yxatini ko'rsatadi. Foydalanuvchini bloklash, o'chirish yoki xabar yuborish funksiyalari hozircha kiritilmagan. `service_role` kalitini frontendga qo'ymang.


## Super Admin boshqaruv paneli — v2

1. `super_admin_features_migration.sql` faylini faqat `multicouple_migration.sql` va `super_admin_migration.sql` muvaffaqiyatli bajarilgandan keyin Supabase SQL Editor'da ishga tushiring.
2. Bu qo‘shimcha migratsiya `love_user_blocks`, `love_announcements`, `love_admin_logs` jadvallarini va admin-only RPC funksiyalarini yaratadi.
3. Barcha loyiha fayllarini Netlify'ga qayta deploy qiling.
4. `/admin.html` sahifasiga Super Admin akkauntingiz bilan kiring.

### v2 funksiyalar
- Foydalanuvchilarni email/UUID bo‘yicha qidirish.
- Foydalanuvchini sabab bilan vaqtincha bloklash yoki blokdan chiqarish. Bloklangan akkauntning juftlik ma’lumotlariga RLS orqali kirishi ham cheklanadi.
- Juftliklar, a’zolar va xotiralar sonini ko‘rish.
- Saytning asosiy sahifasida ko‘rinadigan e’lonlarni joylash va o‘chirish.
- Admin amallari jurnalini ko‘rish.

**Ataylab kiritilmagan:** foydalanuvchi akkauntini butunlay o‘chirish va juftlik/xotiralarni o‘chirish. Bunday amallarni keyinchalik server-side Edge Function, tasdiqlash va backup bilan qo‘shish kerak. Frontendga `service_role` kalitini qo‘ymang.


## E’lon bildirishnomasi (yangilanish)

- Faol e’lonlar sayt ochilganda markaziy, shaffof/blur fonli bildirishnoma oynasida ko‘rsatiladi.
- `×`, fon yoki `Esc` orqali yopish mumkin.
- Yopish holati localStorage/sessionStorage'ga yozilmaydi: shu sahifada qayta ochilmaydi, lekin sahifani yangilash yoki yangi kirishda yana ko‘rsatiladi.
- SQL migratsiya talab qilinmaydi; mavjud e’lonlar RPC orqali olinadi.

## Dynamic member names update
Run `profile_names_migration.sql` in Supabase SQL Editor after the existing multicouple migration, then redeploy this folder. See `PROFILE_NAMES_UPDATE_README.txt` for details.






## Admin e’lonlari: uch tilni qo‘lda kiritish

Super Admin e’lon yaratishda o‘zbekcha, inglizcha va ruscha sarlavha hamda xabarni alohida kiritadi. Nashr qilinganda uchala variant `love_announcements.translations` JSONB ustuniga saqlanadi. Sayt foydalanuvchining tanlangan tiliga mos variantni ko‘rsatadi.

Gemini/AI tarjima Edge Function ushbu versiyadan olib tashlangan. `announcement_translation_migration.sql` avval bajarilgan bo‘lishi kerak; u `translations` ustunini va uch tilli e’lonni saqlaydigan RPC funksiyasini yaratadi. Agar u allaqachon bajarilgan bo‘lsa, qayta bajarish shart emas.


## Username orqali kirish — yangi

Qo‘shimcha autentifikatsiya yangilanishi uchun `USERNAME_AUTH_SETUP_UZ.md` fayliga qarang. Unga mos `username_auth_migration.sql` va `supabase/functions/username_login/` Edge Function qo‘shilgan. SQL migratsiya va Edge Function deploy qilinmaguncha username login ishlamaydi; email login ham yangi Edge Function orqali ishlaydi. `service_role` kalitini faqat Supabase Edge Function secrets ichida saqlang.


## Love story sections, three languages, and PWA

- UZ / RU / EN switcher is always available; the first visit still offers a language choice.
- Private couple space now includes milestones, a photo gallery, love letters, and live countdowns.
- Run `love_story_features_migration.sql` in Supabase so those new records sync for both partners. Until then the UI falls back to this device.
- The site can be installed as an app (`manifest.webmanifest` + `sw.js`).

## Latest update — profile-backed name and Birga kino prototype

- The "Sizning ismingiz" field in couple creation is now filled from `public.love_profiles.display_name` for the signed-in user and is read-only.
- Creating a couple no longer writes that field back into `love_profiles`; the profile remains the source of truth.
- Added a LoveStory-styled "Birga kino" panel with a six-character room-code UI.
- Important: this release includes the room-code interface only. Cross-device room signaling, WebRTC video streaming, shared playback synchronization, and persistent room validation are not yet connected. Do not treat the generated code as a working live room until that integration is added.
