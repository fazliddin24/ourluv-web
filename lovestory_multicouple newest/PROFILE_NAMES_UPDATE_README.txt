LOVESTORY — DINAMIK FOYDALANUVCHI ISMLARI

Nimalar yangilandi:
- Har bir akkauntning salomlashuvida o'z profilidagi ism ko'rsatiladi.
- Juftlik sarlavhasi couple_members orqali topilgan ikki haqiqiy profil ismidan tuziladi.
- Xotira kartasida uni joylagan foydalanuvchining ismi ko'rsatiladi.
- Izoh formasida kim yozayotgani avtomatik ko'rsatiladi; foydalanuvchi boshqa odam nomidan izoh yoza olmaydi.
- Izoh muallifi bazadagi trigger orqali auth.uid() profilidan belgilanadi.
- Eski akkauntlar va eski izohlar uchun profil nomlari migratsiya vaqtida to'ldiriladi.

O'RNATISH:
1. Supabase Dashboard -> SQL Editor -> New query.
2. profile_names_migration.sql faylini to'liq joylashtiring va Run bosing.
3. SQL muvaffaqiyatli tugagach, ushbu ZIP ichidagi lovestory_multicouple papkasini Netlify'ga to'liq deploy qiling.
4. Saytni Ctrl+Shift+R bilan yangilang.

Muhim:
- Avval multicouple_migration.sql bajarilgan bo'lishi kerak.
- Bu migratsiya mavjud couples, memories yoki comments yozuvlarini o'chirmaydi.
- Yangi profiles jadvali auth.users'dagi display_name metadata asosida backfill qilinadi.
- Juftlik yaratishda kiritilgan birinchi ism yaratuvchining love_profiles.display_name qiymatini yangilaydi.
- Taklif orqali qo'shilgan a'zoning ismi ro'yxatdan o'tish paytida kiritgan ismiga asoslanadi.
- SQL migratsiyani bir marta ishga tushirish yetarli; qayta ishlatishga mos yozilgan.
