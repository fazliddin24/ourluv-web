// LoveStory shared localization (UZ default, EN, RU). Preference is remembered.
const LOVE_LANG_KEY = "lovestory_language";
const LOVE_LANG_CHOSEN_KEY = "lovestory_language_chosen";
let loveLanguage = ["uz", "en", "ru"].includes(localStorage.getItem(LOVE_LANG_KEY))
  ? localStorage.getItem(LOVE_LANG_KEY)
  : "uz";

const LOVE_TRANSLATIONS = {
  "♥ LOVESTORY YANGILIKLARI": ["♥ LOVESTORY NEWS", "♥ НОВОСТИ LOVESTORY"],
  "LoveStory bosh sahifa": ["LoveStory home", "Главная LoveStory"],
  "E’lonni yopish": ["Close announcement", "Закрыть объявление"],
  "Choose language": ["Choose language", "Выберите язык"],
  "Language": ["Language", "Язык"],
  "Tilni tanlash": ["Choose language", "Выбор языка"],
  "Tilni tanlang · Choose a language · Выберите язык": ["Tilni tanlang · Choose a language · Выберите язык", "Tilni tanlang · Choose a language · Выберите язык"],
  "♥ SAYT TEST REJIMIDA ISHLAMOQDA": ["♥ WEBSITE IN BETA", "♥ САЙТ В ТЕСТОВОМ РЕЖИМЕ"],
  "♡ LOVE STORY — BETA": ["♡ LOVE STORY — BETA", "♡ LOVE STORY — БЕТА"],
  "YOUR LITTLE WORLD": ["YOUR LITTLE WORLD", "ВАШ МАЛЕНЬКИЙ МИР"],
  "SODDA. SHAXSIY. SIZNIKI.": ["SIMPLE. PRIVATE. YOURS.", "ПРОСТО. ЛИЧНО. ВАШЕ."],
  "WELCOME TO LOVESTORY": ["WELCOME TO LOVESTORY", "ДОБРО ПОЖАЛОВАТЬ В LOVESTORY"],
  "YOUR PRIVATE SPACE": ["YOUR PRIVATE SPACE", "ВАШЕ ЛИЧНОЕ ПРОСТРАНСТВО"],
  "LET'S MAKE IT YOURS": ["LET'S MAKE IT YOURS", "СОЗДАЙТЕ СВОЙ МИР"],
  "OUR LOVE STORY": ["OUR LOVE STORY", "НАША ИСТОРИЯ ЛЮБВИ"],
  "SHARE YOUR LITTLE WORLD": ["SHARE YOUR LITTLE WORLD", "ПОДЕЛИТЕСЬ ВАШИМ МИРОМ"],
  "THE LITTLE THINGS MATTER": ["THE LITTLE THINGS MATTER", "МЕЛОЧИ ИМЕЮТ ЗНАЧЕНИЕ"],
  "A LITTLE DATE NIGHT": ["A LITTLE DATE NIGHT", "МАЛЕНЬКИЙ ВЕЧЕР ВДВОЁМ"],
  "Qanday ishlaydi?": ["How it works", "Как это работает"],
  "Kirish": ["Log in", "Войти"],
  "Chiqish": ["Log out", "Выйти"],
  "Sayt test rejimida ishlamoqda": ["The website is in beta", "Сайт работает в тестовом режиме"],
  "Ikki qalb.": ["Two hearts.", "Два сердца."],
  "Bitta hikoya.": ["One story.", "Одна история."],
  "Eng qadrli lahzalaringiz, suratlaringiz va so‘zlaringiz uchun faqat ikkingizga tegishli kichik olam.": ["A little world just for the two of you, for your most precious moments, photos and words.", "Маленький мир только для вас двоих — для самых дорогих моментов, фотографий и слов."],
  "O‘z Love Story’ingni yarat": ["Create your Love Story", "Создать свою Love Story"],
  "Hikoyangizni birga yarating": ["Create your story together", "Создайте свою историю вместе"],
  "Hisob yarating": ["Create an account", "Создайте аккаунт"],
  "Email orqali ro‘yxatdan o‘ting va o‘z makoningizni oching.": ["Sign up with your email and open your private space.", "Зарегистрируйтесь по электронной почте и откройте своё личное пространство."],
  "Sevganingizni taklif qiling": ["Invite your loved one", "Пригласите любимого человека"],
  "Maxsus kod yoki havolani yuboring. Ikkinchi inson qo‘shilsin.": ["Send a special code or link so your partner can join.", "Отправьте специальный код или ссылку, чтобы ваш партнёр присоединился."],
  "Xotiralarni jamlang": ["Collect your memories", "Собирайте воспоминания"],
  "Suratlar, videolar, audio va eng go‘zal lahzalarni saqlang.": ["Save photos, videos, audio and your most beautiful moments.", "Сохраняйте фотографии, видео, аудио и самые прекрасные моменты."],
  "Bu hikoya sizniki.": ["This story is yours.", "Эта история — ваша."],
  "Hisob yaratildi. Emailingizga yuborilgan tasdiqlash havolasini bosing, keyin tizimga kiring.": ["Account created. Click the confirmation link sent to your email, then log in.", "Аккаунт создан. Перейдите по ссылке подтверждения из письма, затем войдите."],
  "Ismingizni kiriting.": ["Enter your name.", "Введите имя."],
  "Amalni bajarib bo‘lmadi.": ["The action could not be completed.", "Не удалось выполнить действие."],
  "Shaxsiy makonni yuklashda xatolik.": ["There was a problem loading your private space.", "Не удалось загрузить ваше личное пространство."],
  "Hisobingiz vaqtincha cheklangan. LoveStory administratori bilan bog‘laning.": ["Your account is temporarily restricted. Contact the LoveStory administrator.", "Ваш аккаунт временно ограничен. Свяжитесь с администратором LoveStory."],
  "Kirish yoki yangi hisob yaratish orqali boshlang.": ["Get started by logging in or creating a new account.", "Начните, войдя в аккаунт или создав новый."],
  "Ro‘yxatdan o‘tish": ["Sign up", "Регистрация"],
  "Ismingiz": ["Your name", "Ваше имя"],
  "Ismingizni kiriting": ["Enter your name", "Введите имя"],
  "Email manzil": ["Email address", "Электронная почта"],
  "Parol": ["Password", "Пароль"],
  "Kamida 6 ta belgi": ["At least 6 characters", "Не менее 6 символов"],
  "Hisob yaratish ♡": ["Create account ♡", "Создать аккаунт ♡"],
  "Kirish ♡": ["Log in ♡", "Войти ♡"],
  "To‘liq ismingiz": ["Full name", "Полное имя"],
  "Username": ["Username", "Имя пользователя"],
  "Username yoki email": ["Username or email", "Имя пользователя или email"],
  "Masalan: Fazliddin Aminov": ["e.g. Fazliddin Aminov", "Например: Фазлиддин Аминов"],
  "masalan: fazliddin": ["e.g. fazliddin", "например: fazliddin"],
  "Username yoki email manzilingiz": ["Your username or email", "Ваш username или email"],
  "Username 3–24 belgidan iborat bo‘lsin: faqat kichik lotin harflari, raqam va _ ishlating.": ["Username must be 3–24 characters: lowercase Latin letters, numbers and _ only.", "Имя пользователя должно содержать 3–24 символа: только строчные латинские буквы, цифры и _ ."],
  "To‘g‘ri email manzil kiriting.": ["Enter a valid email address.", "Введите корректный адрес электронной почты."],
  "Username yoki email manzilini kiriting.": ["Enter your username or email.", "Введите имя пользователя или email."],
  "Bu username band qilingan. Boshqasini tanlang.": ["That username is already taken. Choose another.", "Это имя пользователя уже занято. Выберите другое."],
  "Hisob yaratildi. Emailingizga yuborilgan tasdiqlash havolasini bosing, keyin username yoki email bilan kiring.": ["Account created. Confirm your email using the link we sent, then log in with your username or email.", "Аккаунт создан. Подтвердите email по ссылке из письма, затем войдите по имени пользователя или email."],
  "Username yoki parol noto‘g‘ri, yoxud email tasdiqlanmagan.": ["Incorrect username or password, or email not confirmed.", "Неверное имя пользователя или пароль, либо email не подтверждён."],
  "Faqat sizlar uchun": ["Only for the two of you", "Только для вас двоих"],
  "🔒 Faqat sizlar uchun": ["🔒 Only for the two of you", "🔒 Только для вас двоих"],
  "Ismlaringizni va hikoyangiz boshlangan sanani kiriting.": ["Enter your names and the date your story began.", "Введите ваши имена и дату начала вашей истории."],
  "Sizga taklif yuborilgan ko‘rinadi. Kodni tasdiqlang yoki yangi hikoya yarating.": ["It looks like you received an invitation. Confirm the code or create a new story.", "Похоже, вы получили приглашение. Подтвердите код или создайте новую историю."],
  "Sizning ismingiz": ["Your name", "Ваше имя"],
  "Juftingizning ismi": ["Your partner’s name", "Имя партнёра"],
  "Profilingizdan olinadi": ["Taken from your profile", "Берётся из вашего профиля"],
  "Ismingiz akkauntingiz profilidan avtomatik olinadi.": ["Your name is taken automatically from your account profile.", "Ваше имя автоматически берётся из профиля аккаунта."],
  "Masalan: Ali": ["e.g. Alex", "Например: Алекс"],
  "Masalan: Madina": ["e.g. Maria", "Например: Мария"],
  "Hikoyangiz boshlangan sana": ["The date your story began", "Дата начала вашей истории"],
  "Hikoyangiz haqida": ["About your story", "О вашей истории"],
  "(ixtiyoriy)": ["(optional)", "(необязательно)"],
  "Qanday tanishgansiz? Bu yerga o‘z hikoyangizni yozing...": ["How did you meet? Write your story here...", "Как вы познакомились? Напишите вашу историю здесь..."],
  "Bizning hikoyamizni yaratish ♥": ["Create our story ♥", "Создать нашу историю ♥"],
  "yoki": ["or", "или"],
  "Sizga yuborilgan taklif kodini kiriting": ["Enter the invitation code you received", "Введите полученный код приглашения"],
  "Masalan: A1B2C3D4": ["e.g. A1B2C3D4", "Например: A1B2C3D4"],
  "Taklifga qo‘shilish": ["Join the invitation", "Присоединиться по приглашению"],
  "Salom,": ["Hello,", "Привет,"],
  "siz": ["you", "вы"],
  "Sizning hikoyangiz": ["Your story", "Ваша история"],
  "Bizning hikoyamiz. Avvalgi xotiralarimiz shu yerda saqlanadi.": ["Our story. Our memories are kept here.", "Наша история. Здесь хранятся наши воспоминания."],
  "kundan beri birgasiz": ["days together", "дней вместе"],
  "Juftingizni taklif qiling": ["Invite your partner", "Пригласите партнёра"],
  "Kodni yuboring. U ro‘yxatdan o‘tib, shu hikoyaga qo‘shila oladi.": ["Send the code. They can sign up and join this story.", "Отправьте код. Партнёр сможет зарегистрироваться и присоединиться к этой истории."],
  "Kodni nusxalash": ["Copy code", "Скопировать код"],
  "Taklif havolasini nusxalash": ["Copy invitation link", "Скопировать ссылку-приглашение"],
  "Bizning xotiralar": ["Our memories", "Наши воспоминания"],
  "Har bir surat — bir hikoya.": ["Every photo tells a story.", "Каждая фотография — это история."],
  "Yangi xotira qo‘shish": ["Add a new memory", "Добавить воспоминание"],
  "＋ Faylni tanlang": ["＋ Choose a file", "＋ Выбрать файл"],
  "Rasm, video yoki audio · maksimal 50 MB": ["Image, video or audio · max 50 MB", "Фото, видео или аудио · максимум 50 МБ"],
  "Xotira nomi": ["Memory title", "Название воспоминания"],
  "Birinchi uchrashuvimiz": ["Our first meeting", "Наша первая встреча"],
  "Sana": ["Date", "Дата"],
  "Bu lahza haqida yozing": ["Write about this moment", "Расскажите об этом моменте"],
  "Nimani his qilgandingiz?": ["What did you feel?", "Что вы чувствовали?"],
  "Xotirani saqlash ♥": ["Save memory ♥", "Сохранить воспоминание ♥"],
  "Eng yangilari": ["Newest first", "Сначала новые"],
  "Eng eskilari": ["Oldest first", "Сначала старые"],
  "Birinchi xotirangizni qo‘shing. ♡": ["Add your first memory. ♡", "Добавьте своё первое воспоминание. ♡"],
  "Joylagan:": ["Posted by:", "Добавил(а):"],
  "Xotira ko‘rish": ["View memory", "Просмотр воспоминания"],
  "Yopish": ["Close", "Закрыть"],
  "Kim yozmoqda?": ["Who is writing?", "Кто пишет?"],
  "Mehrli izoh...": ["A lovely comment...", "Тёплый комментарий..."],
  "Izoh yuborish": ["Send comment", "Отправить комментарий"],
  "To‘liq o‘qish ↗": ["Read more ↗", "Читать полностью ↗"],
  "LOVESTORY YANGILIKLARI": ["LOVESTORY NEWS", "НОВОСТИ LOVESTORY"],
  "Birga kino": ["Watch together", "Кино вместе"],
  "Masofada bo‘lsangiz ham, bir vaqtda kino tomosha qilish uchun kichik makoningiz.": ["Your little space to watch a movie together, even when you're far apart.", "Ваше маленькое пространство, чтобы смотреть кино одновременно, даже на расстоянии."],
  "♥ Xona yaratish": ["♥ Create room", "♥ Создать комнату"],
  "Xonaga qo‘shilish": ["Join room", "Присоединиться к комнате"],
  "SIZNING 6 BELGILI XONA KODINGIZ": ["YOUR 6-CHARACTER ROOM CODE", "ВАШ 6-СИМВОЛЬНЫЙ КОД КОМНАТЫ"],
  "Bu hozircha dizayn va xona kodi prototipi. Haqiqiy ikki qurilmali video ulanish keyingi integratsiyada yoqiladi.": ["This is currently a room-code prototype. Video connection between two devices will be enabled in a later integration.", "Пока это прототип интерфейса и кода комнаты. Видеосвязь между двумя устройствами будет добавлена на следующем этапе."],
  "Juftingiz yuborgan kod": ["Code sent by your partner", "Код, который отправил ваш партнёр"],
  "Xonaga kirish": ["Enter room", "Войти в комнату"],
  "✦ Xona kodi 6 ta harf va raqamdan tuziladi. Video fayl/havola va sinxron tomosha qilish imkoniyati keyingi bosqichda ulanadi.": ["✦ The room code contains 6 letters and numbers. Video files/links and synchronized playback will be added in the next stage.", "✦ Код комнаты состоит из 6 букв и цифр. Видео и синхронный просмотр будут добавлены на следующем этапе."],
  "XONA KODI": ["ROOM CODE", "КОД КОМНАТЫ"],
  "Fayl tanlash": ["Choose file", "Выбрать файл"],
  "Yuklash": ["Load", "Загрузить"],
  "yoki video havolasi (https://...mp4)": ["or a video link (https://...mp4)", "или ссылка на видео (https://...mp4)"],
  "Ikkalangiz bir xil film faylini tanlang. Play, pauza va surish avtomatik sinxronlanadi.": ["Both of you pick the same movie file. Play, pause and seeking sync automatically.", "Выберите один и тот же файл фильма. Пуск, пауза и перемотка синхронизируются автоматически."],
  "Juftingizni kutyapmiz…": ["Waiting for your partner…", "Ждём вашего партнёра…"],
  "Foydalanuvchi": ["User", "Пользователь"],
  "Noma'lum": ["Unknown", "Неизвестно"],
  "Kuting...": ["Please wait...", "Подождите..."],
  "Yaratilmoqda...": ["Creating...", "Создание..."],
  "Tekshirilmoqda...": ["Checking...", "Проверка..."],
  "Yuklanmoqda...": ["Uploading...", "Загрузка..."],
  "Taklif kodini kiriting.": ["Enter the invitation code.", "Введите код приглашения."],
  "Sizning Love Story’ingiz yaratildi! ♡": ["Your Love Story is ready! ♡", "Ваша Love Story создана! ♡"],
  "Juftlikka muvaffaqiyatli qo‘shildingiz! ♥": ["You joined the couple successfully! ♥", "Вы успешно присоединились к паре! ♥"],
  "Profilingizda ism topilmadi. Avval profilingizni to‘ldiring.": ["No name was found on your profile. Please complete your profile first.", "В профиле не найдено имя. Сначала заполните профиль."],
  "Juftlik ma’lumotlari topilmadi.": ["Couple details were not found.", "Данные пары не найдены."],
  "Ulanishda xatolik.": ["There was a connection problem.", "Ошибка соединения."],
  "MADE WITH": ["MADE WITH", "СДЕЛАНО С"],
  "FOR TWO": ["FOR TWO", "ДЛЯ ДВОИХ"],
  "Oldingi": ["Previous", "Предыдущее"],
  "Keyingi": ["Next", "Следующее"],
  "Orqaga": ["Back", "Назад"],
  "← Orqaga": ["← Back", "← Назад"],

  // New love-story sections
  "Yopiq — faqat ikkimiz uchun": ["Private — just for the two of us", "Закрыто — только для нас двоих"],
  "Hikoyamiz va muhim sanalar": ["Our story and milestones", "Наша история и важные даты"],
  "Birga bosib o‘tgan yo‘lingizni sanalar bilan saqlang.": ["Keep the path you walked together, marked by dates.", "Сохраните путь, который вы прошли вместе, по датам."],
  "Yangi muhim sana": ["A new milestone", "Новая важная дата"],
  "Sarlavha": ["Title", "Заголовок"],
  "Masalan: Birinchi sayohatimiz": ["e.g. Our first trip", "Например: Наше первое путешествие"],
  "Hikoya": ["Story", "История"],
  "Bu kun haqida yozing...": ["Write about this day...", "Напишите об этом дне..."],
  "Surat (ixtiyoriy)": ["Photo (optional)", "Фото (необязательно)"],
  "Muhim sanani saqlash ♥": ["Save milestone ♥", "Сохранить важную дату ♥"],
  "Hali muhim sanalar yo‘q. Birinchi kuningizni qo‘shing. ♡": ["No milestones yet. Add your first special day. ♡", "Пока нет важных дат. Добавьте свой первый особенный день. ♡"],
  "Tahrirlash": ["Edit", "Изменить"],
  "O‘chirish": ["Delete", "Удалить"],
  "Saqlash": ["Save", "Сохранить"],
  "Bekor qilish": ["Cancel", "Отмена"],
  "Muhim sana saqlandi ♥": ["Milestone saved ♥", "Важная дата сохранена ♥"],
  "Muhim sana yangilandi ♡": ["Milestone updated ♡", "Важная дата обновлена ♡"],
  "Muhim sana o‘chirildi.": ["Milestone deleted.", "Важная дата удалена."],
  "Sarlavha va sanani kiriting.": ["Enter a title and a date.", "Введите заголовок и дату."],
  "Foto galereya va xotiralar": ["Photo gallery and memories", "Фотогалерея и воспоминания"],
  "Suratlaringizni ochib, izohlari bilan qayta his qiling.": ["Open your photos and feel those captions again.", "Откройте фотографии и снова прочувствуйте подписи."],
  "Galereyada hali surat yo‘q. Xotiralarga rasm qo‘shing. ♡": ["No photos in the gallery yet. Add a picture to your memories. ♡", "В галерее пока нет фото. Добавьте снимок в воспоминания. ♡"],
  "Sevgi maktublari va eslatmalar": ["Love letters and notes", "Любовные письма и записки"],
  "Yuragingizdagi so‘zlarni bir-biringiz uchun saqlang.": ["Keep the words in your heart, written for each other.", "Сохраните слова из сердца — друг для друга."],
  "Yangi maktub": ["A new letter", "Новое письмо"],
  "Maktub sarlavhasi": ["Letter title", "Заголовок письма"],
  "Masalan: Senga, kechki payt": ["e.g. For you, this evening", "Например: Тебе, этим вечером"],
  "Maktub matni": ["Letter", "Текст письма"],
  "Bugun senga aytmoqchi bo‘lganlarim...": ["What I want to tell you today...", "Что я хочу сказать тебе сегодня..."],
  "Maktubni saqlash ♥": ["Save letter ♥", "Сохранить письмо ♥"],
  "Hali maktub yo‘q. Birinchi shirin so‘zni yozing. ♡": ["No letters yet. Write the first sweet words. ♡", "Писем пока нет. Напишите первые тёплые слова. ♡"],
  "Maktub saqlandi ♥": ["Letter saved ♥", "Письмо сохранено ♥"],
  "Maktub o‘chirildi.": ["Letter deleted.", "Письмо удалено."],
  "Maktubni o‘qish": ["Read letter", "Прочитать письмо"],
  "Kimdan": ["From", "От"],
  "Muhim sanalarga teskari sanoq": ["Countdown to special dates", "Обратный отсчёт до важных дат"],
  "Yaqinlashayotgan kunlarni birga kuting.": ["Wait for the coming days together.", "Ждите приближающиеся дни вместе."],
  "Yangi maxsus sana": ["A new special date", "Новая особая дата"],
  "Sana turi": ["Date type", "Тип даты"],
  "Yillik": ["Yearly", "Ежегодно"],
  "Bir martalik": ["One time", "Один раз"],
  "Yubiley": ["Anniversary", "Годовщина"],
  "Tug‘ilgan kun": ["Birthday", "День рождения"],
  "Maxsus sana": ["Special date", "Особая дата"],
  "Sanani saqlash ♥": ["Save date ♥", "Сохранить дату ♥"],
  "Hali maxsus sanalar yo‘q. Yaqin kunni qo‘shing. ♡": ["No special dates yet. Add a coming day. ♡", "Особых дат пока нет. Добавьте ближайший день. ♡"],
  "Sana saqlandi ♥": ["Date saved ♥", "Дата сохранена ♥"],
  "Sana o‘chirildi.": ["Date deleted.", "Дата удалена."],
  "Bugun!": ["Today!", "Сегодня!"],
  "kun": ["days", "дн."],
  "soat": ["hrs", "час"],
  "daq": ["min", "мин"],
  "son": ["sec", "сек"],
  "Bizning yubiley": ["Our anniversary", "Наша годовщина"],
  "Hikoya bo‘limlari": ["Story sections", "Разделы истории"],
  "Sanalar": ["Dates", "Даты"],
  "Galereya": ["Gallery", "Галерея"],
  "Maktublar": ["Letters", "Письма"],
  "Xotiralar": ["Memories", "Воспоминания"],
  "Kino": ["Movie", "Кино"],
  "Hikoya": ["Story", "История"],
  "Ma’lumotlar hozircha shu qurilmada saqlanmoqda. Juftingiz bilan sinxronlash uchun Supabase migratsiyasini ishga tushiring.": ["These notes are saved on this device for now. Run the Supabase migration so they sync with your partner.", "Пока эти записи хранятся на этом устройстве. Запустите миграцию Supabase, чтобы они синхронизировались с партнёром."],
  "Faqat rasm yuklash mumkin.": ["Only images can be uploaded.", "Можно загружать только изображения."],
  "Fayl 50 MB dan katta.": ["The file is larger than 50 MB.", "Размер файла превышает 50 МБ."],
  "Faqat rasm, video yoki audio yuklash mumkin.": ["Only images, videos or audio can be uploaded.", "Можно загружать только фото, видео или аудио."],
  "Xotira saqlanmadi.": ["Memory could not be saved.", "Не удалось сохранить воспоминание."],
  "Yangi xotira saqlandi ♥": ["New memory saved ♥", "Новое воспоминание сохранено ♥"],
  "Taklif kodi nusxalandi ♡": ["Invitation code copied ♡", "Код приглашения скопирован ♡"],
  "Taklif havolasi nusxalandi ♡": ["Invitation link copied ♡", "Ссылка-приглашение скопирована ♡"],
  "Ilovani o‘rnatish": ["Install the app", "Установить приложение"],
  "LoveStory’ni telefoningizga o‘rnating": ["Install LoveStory on your phone", "Установите LoveStory на телефон"],
  "Tezroq ochiladi va alohida ilova kabi ishlaydi.": ["It opens faster and feels like its own little app.", "Открывается быстрее и работает как отдельное приложение."],
  "O‘rnatish": ["Install", "Установить"],
  "Keyinroq": ["Later", "Позже"],
  "iPhone’da ulashish tugmasini bosing va “Bosh ekranga qo‘shish”ni tanlang.": ["On iPhone, tap Share, then choose Add to Home Screen.", "На iPhone нажмите «Поделиться» и выберите «На экран Домой»."],
  "O‘rnatish oynasi yopildi.": ["Install prompt dismissed.", "Окно установки закрыто."],

  // Movie room
  "LoveStory — Birga kino": ["LoveStory — Watch together", "LoveStory — Кино вместе"],
  "Ulanmoqda…": ["Connecting…", "Подключение…"],
  "Film tanlang yoki video havolasini kiriting": ["Choose a film or paste a video link", "Выберите фильм или вставьте ссылку на видео"],
  "Katta ekran": ["Full screen", "Полный экран"],
  "⛶ Katta ekran": ["⛶ Full screen", "⛶ Полный экран"],
  "Katta ekrandan chiqish": ["Exit full screen", "Выйти из полного экрана"],
  "⤢ Chiqish": ["⤢ Exit", "⤢ Выйти"],
  "Hozircha film boshlanmadi": ["The film has not started yet", "Фильм ещё не начался"],
  "Video havolasi": ["Video link", "Ссылка на видео"],
  "Video havolasi (https://…mp4)": ["Video link (https://…mp4)", "Ссылка на видео (https://…mp4)"],
  "Filmni biringiz tanlasangiz kifoya. Juftingizga ham video ochiladi. Fayldan tomosha qilish uchun Chrome yoki Edge tavsiya etiladi.": ["One of you can choose the film. It opens for your partner too. Chrome or Edge is recommended for local files.", "Достаточно, чтобы фильм выбрал один из вас. Видео откроется и у партнёра. Для файлов лучше Chrome или Edge."],
  "Chat ♡": ["Chat ♡", "Чат ♡"],
  "Xabar": ["Message", "Сообщение"],
  "Xabar yozing…": ["Write a message…", "Напишите сообщение…"],
  "Xabar yuborish": ["Send message", "Отправить сообщение"],
  "Tomosha jurnali": ["Watch log", "Журнал просмотра"],
  "Juftingiz xonada ♥": ["Your partner is in the room ♥", "Партнёр в комнате ♥"],
  "Xonaga kirdingiz": ["You entered the room", "Вы вошли в комнату"],
  "Xona kodi noto‘g‘ri.": ["The room code is invalid.", "Неверный код комнаты."],
  "Orqaga qaytish": ["Go back", "Вернуться назад"],
  "Avval tizimga kiring.": ["Please log in first.", "Сначала войдите в аккаунт."],
  "Kod nusxalandi ✓": ["Code copied ✓", "Код скопирован ✓"],
  "Davom ettirish uchun play bosing.": ["Press play to continue.", "Нажмите play, чтобы продолжить."],
  "Brauzer avtomatik ijroga ruxsat bermadi — play bosing.": ["The browser blocked autoplay — press play.", "Браузер заблокировал автозапуск — нажмите play."],
  "Film tayyor — play tugmasini bosing.": ["The film is ready — press play.", "Фильм готов — нажмите play."],
  "Ovozni yoqish uchun videodagi ovoz tugmasini bosing 🔊": ["Tap the volume button on the video to unmute 🔊", "Нажмите кнопку звука на видео, чтобы включить звук 🔊"],
  "Bu brauzer film uzatishni qo‘llamaydi. Chrome yoki Edge ishlating.": ["This browser cannot share the film. Please use Chrome or Edge.", "Этот браузер не умеет передавать фильм. Используйте Chrome или Edge."],
  "Havola https:// bilan boshlanishi kerak.": ["The link must start with https://", "Ссылка должна начинаться с https://"],
  "Siz video havolasini yukladingiz": ["You loaded a video link", "Вы загрузили ссылку на видео"],
  "Film yuklanmoqda...": ["Loading the film...", "Фильм загружается..."],
  "Film tayyor — ijro etish uchun play bosing.": ["The film is ready — press play to start.", "Фильм готов — нажмите play для запуска."],
  "Video ochilmadi. To'g'ridan-to'g'ri MP4 havolasi yoki faylni sinab ko'ring.": ["The video could not be opened. Try a direct MP4 link or a file.", "Видео не открылось. Попробуйте прямую ссылку MP4 или файл."],
  "Juftingiz": ["Your partner", "Ваш партнёр"],

  // Admin
  "SUPER ADMIN": ["SUPER ADMIN", "СУПЕР АДМИН"],
  "Admin ruxsati tekshirilmoqda…": ["Checking admin access…", "Проверяем права администратора…"],
  "PRIVATE CONTROL CENTER": ["PRIVATE CONTROL CENTER", "ЗАКРЫТЫЙ ЦЕНТР УПРАВЛЕНИЯ"],
  "Admin akkauntingiz bilan kiring.": ["Sign in with your admin account.", "Войдите с аккаунтом администратора."],
  "Ruxsat yo‘q": ["Access denied", "Нет доступа"],
  "Bu hisob Super Admin sifatida ro‘yxatdan o‘tmagan.": ["This account is not registered as Super Admin.", "Этот аккаунт не зарегистрирован как Super Admin."],
  "Asosiy sahifaga qaytish": ["Back to the home page", "Вернуться на главную"],
  "CONTROL CENTER": ["CONTROL CENTER", "ЦЕНТР УПРАВЛЕНИЯ"],
  "LoveStory boshqaruvi": ["LoveStory administration", "Управление LoveStory"],
  "Yagona Super Admin boshqaruv paneli.": ["The single Super Admin dashboard.", "Единая панель Super Admin."],
  "Yangilash ↻": ["Refresh ↻", "Обновить ↻"],
  "Yangilash": ["Refresh", "Обновить"],
  "Faol foydalanuvchilar": ["Active users", "Активные пользователи"],
  "Oxirgi 2 daqiqada": ["In the last 2 minutes", "За последние 2 минуты"],
  "Bugungi tashrifchilar": ["Today’s visitors", "Посетители сегодня"],
  "Noyob brauzerlar": ["Unique browsers", "Уникальные браузеры"],
  "Jami tashrifchilar": ["Total visitors", "Всего посетителей"],
  "Noyob brauzer ID": ["Unique browser IDs", "Уникальные ID браузеров"],
  "Ro‘yxatdan o‘tganlar": ["Registered users", "Зарегистрированные"],
  "Auth hisoblari": ["Auth accounts", "Аккаунты Auth"],
  "Juftliklar": ["Couples", "Пары"],
  "Love Story’lar": ["Love Stories", "Love Story"],
  "Yuklangan xotiralar": ["Uploaded memories", "Загруженные воспоминания"],
  "Foydalanuvchilar": ["Users", "Пользователи"],
  "E’lonlar": ["Announcements", "Объявления"],
  "Xavfsizlik jurnali": ["Security log", "Журнал безопасности"],
  "Email yoki UUID bo‘yicha qidirish": ["Search by email or UUID", "Поиск по email или UUID"],
  "Qidirish": ["Search", "Искать"],
  "Email": ["Email", "Email"],
  "Ro‘yxatdan o‘tgan": ["Registered", "Регистрация"],
  "Oxirgi kirish": ["Last sign-in", "Последний вход"],
  "Holat": ["Status", "Статус"],
  "Amal": ["Action", "Действие"],
  "Bloklangan foydalanuvchi juftlik ma’lumotlariga kira olmaydi va yangi juftlik yarata olmaydi. Super Admin hisobini bloklash mumkin emas.": ["A blocked user cannot open couple data or create a new couple. The Super Admin account cannot be blocked.", "Заблокированный пользователь не может открыть данные пары и создать новую пару. Аккаунт Super Admin блокировать нельзя."],
  "Yangi e’lon": ["New announcement", "Новое объявление"],
  "Sarlavha va xabarni istalgan tilda yozing. Ular o'zbek, ingliz va rus tillariga tarjima qilinadi. Tarjima uchun matn Google Translate'ga yuboriladi.": ["Write the title and message in any language. They will be translated into Uzbek, English and Russian. The text is sent to Google Translate.", "Напишите заголовок и сообщение на любом языке. Они будут переведены на узбекский, английский и русский. Текст отправляется в Google Translate."],
  "Xabar": ["Message", "Сообщение"],
  "Xabar matni": ["Message text", "Текст сообщения"],
  "Uch tilda e’lonni yuborish": ["Publish in three languages", "Опубликовать на трёх языках"],
  "Faol e’lonlar": ["Active announcements", "Активные объявления"],
  "Uchala til matni birgalikda saqlanadi. Foydalanuvchi sayt tilini o‘zgartirganda mos tarjima darhol ko‘rsatiladi.": ["All three language versions are stored together. When a visitor changes the site language, the matching translation appears immediately.", "Все три языковые версии хранятся вместе. Когда посетитель меняет язык сайта, сразу показывается нужный перевод."],
  "Admin amallari tarixi": ["Admin action history", "История действий администратора"],
  "Vaqt": ["Time", "Время"],
  "Foydalanuvchi ID": ["User ID", "ID пользователя"],
  "Tafsilot": ["Details", "Детали"],
  "Hisobni butunlay o‘chirish bu versiyada yo‘q: xotiralar va fayllarni tasodifan yo‘qotmaslik uchun avval bloklash ishlatiladi. Account deletion keyin server-side Edge Function bilan qo‘shiladi.": ["Permanent account deletion is not in this version: blocking is used first so memories and files are not lost by accident. Account deletion will be added later with a server-side Edge Function.", "Полное удаление аккаунта в этой версии отсутствует: сначала используется блокировка, чтобы случайно не потерять воспоминания и файлы. Удаление аккаунта позже будет добавлено через серверную Edge Function."],
  "Yuklanmoqda…": ["Loading…", "Загрузка…"],
  "Foydalanuvchi topilmadi.": ["No users found.", "Пользователи не найдены."],
  "Hozircha juftlik yo‘q.": ["No couples yet.", "Пар пока нет."],
  "Faol e’lon yo‘q.": ["No active announcements.", "Активных объявлений нет."],
  "Hozircha yozuv yo‘q.": ["No records yet.", "Записей пока нет."],
  "Bloklangan": ["Blocked", "Заблокирован"],
  "Faol": ["Active", "Активен"],
  "Bloklash": ["Block", "Заблокировать"],
  "Blokdan chiqarish": ["Unblock", "Разблокировать"],
  "O‘chirish": ["Delete", "Удалить"],
  "Ma’lumotlar yangilandi.": ["Data refreshed.", "Данные обновлены."],
  "Tekshirilmoqda…": ["Checking…", "Проверка…"],
  "Sarlavha va xabarni kiriting.": ["Enter a title and a message.", "Введите заголовок и сообщение."],
  "Tarjima qilinmoqda...": ["Translating...", "Перевод..."],
  "Tarjima xizmati hali yoqilmagan.": ["The translation service is not enabled yet.", "Сервис перевода ещё не включён."],
  "Tarjima xizmati javob bermadi.": ["The translation service did not respond.", "Сервис перевода не ответил."],
  "Tarjima olinmadi.": ["The translation could not be retrieved.", "Не удалось получить перевод."],
  "Yuborish bekor qilindi.": ["Publishing was cancelled.", "Публикация отменена."],
  "E'lon saqlanmoqda...": ["Saving the announcement...", "Объявление сохраняется..."],
  "E’lon UZ / EN / RU tillarida muvaffaqiyatli joylandi.": ["The announcement was published in UZ / EN / RU.", "Объявление успешно опубликовано на UZ / EN / RU."],
  "E’lon uch tilda joylandi.": ["The announcement was published in three languages.", "Объявление опубликовано на трёх языках."],
  "E’lonni joylash amalga oshmadi.": ["The announcement could not be published.", "Не удалось опубликовать объявление."],
  "E’lonni o‘chirasizmi?": ["Delete this announcement?", "Удалить это объявление?"],
  "E’lon o‘chirildi.": ["Announcement deleted.", "Объявление удалено."],
  "Bloklash sababini kiriting:": ["Enter a reason for blocking:", "Укажите причину блокировки:"],
  "Qoidabuzarlik": ["Policy violation", "Нарушение правил"],
  "Sababni kiriting.": ["Enter a reason.", "Укажите причину."],
  "Ushbu foydalanuvchini blokdan chiqarasizmi?": ["Unblock this user?", "Разблокировать этого пользователя?"],
  "Ushbu foydalanuvchini bloklaysizmi?": ["Block this user?", "Заблокировать этого пользователя?"],
  "Foydalanuvchi blokdan chiqarildi.": ["The user was unblocked.", "Пользователь разблокирован."],
  "Foydalanuvchi bloklandi.": ["The user was blocked.", "Пользователь заблокирован."],
  "Super Admin": ["Super Admin", "Super Admin"]
};

function loveT(uz) {
  if (uz == null) return "";
  if (loveLanguage === "uz") return uz;
  const entry = LOVE_TRANSLATIONS[uz];
  return entry ? entry[loveLanguage === "en" ? 0 : 1] : uz;
}
function loveLocale() {
  return loveLanguage === "en" ? "en-US" : loveLanguage === "ru" ? "ru-RU" : "uz-UZ";
}
function translateTextValue(value) {
  const raw = value;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  let translated = loveT(trimmed);
  if (translated === trimmed && trimmed.startsWith("Birgalikdagi sana: ")) {
    translated = (loveLanguage === "en" ? "Together since: " : loveLanguage === "ru" ? "Вместе с: " : "Birgalikdagi sana: ") + trimmed.slice("Birgalikdagi sana: ".length);
  }
  if (translated === trimmed && trimmed.startsWith("kundan beri birgasiz")) {
    translated = loveLanguage === "en" ? "days together" : loveLanguage === "ru" ? "дней вместе" : trimmed;
  }
  if (translated === trimmed && /^\d+ TA XOTIRA$/.test(trimmed)) {
    translated = loveLanguage === "en" ? `${trimmed.match(/^\d+/)[0]} MEMORIES` : loveLanguage === "ru" ? `${trimmed.match(/^\d+/)[0]} ВОСПОМИНАНИЙ` : trimmed;
  }
  if (translated === trimmed && trimmed.startsWith("IZOHLAR · ")) {
    translated = (loveLanguage === "en" ? "COMMENTS · " : loveLanguage === "ru" ? "КОММЕНТАРИИ · " : "IZOHLAR · ") + trimmed.split("·").slice(1).join("·").trim();
  }
  if (translated === trimmed && trimmed.startsWith("Salom, ")) {
    translated = (loveLanguage === "en" ? "Hello, " : loveLanguage === "ru" ? "Привет, " : "Salom, ") + trimmed.slice(6);
  }
  if (translated === trimmed && / nomidan izoh saqlandi ♡$/.test(trimmed)) {
    const name = trimmed.replace(/ nomidan izoh saqlandi ♡$/, "");
    translated = loveLanguage === "en" ? `Comment saved as ${name} ♡` : loveLanguage === "ru" ? `Комментарий сохранён от имени ${name} ♡` : trimmed;
  }
  if (translated === trimmed && trimmed.startsWith("Taklif kodi: ")) {
    translated = (loveLanguage === "en" ? "Invitation code: " : loveLanguage === "ru" ? "Код приглашения: " : "Taklif kodi: ") + trimmed.slice("Taklif kodi: ".length);
  }
  if (translated === trimmed && trimmed.startsWith("Xonani ochishda xatolik: ")) {
    translated = (loveLanguage === "en" ? "Could not open the room: " : loveLanguage === "ru" ? "Не удалось открыть комнату: " : "Xonani ochishda xatolik: ") + trimmed.slice("Xonani ochishda xatolik: ".length);
  }
  if (translated === trimmed && trimmed.startsWith("Ulanish yoki SQL migratsiya xatosi: ")) {
    translated = (loveLanguage === "en" ? "Connection or SQL migration error: " : loveLanguage === "ru" ? "Ошибка соединения или SQL-миграции: " : "Ulanish yoki SQL migratsiya xatosi: ") + trimmed.slice("Ulanish yoki SQL migratsiya xatosi: ".length);
  }
  if (translated === trimmed && trimmed.startsWith("Xatolik: ")) {
    translated = (loveLanguage === "en" ? "Error: " : loveLanguage === "ru" ? "Ошибка: " : "Xatolik: ") + trimmed.slice("Xatolik: ".length);
  }
  return raw.replace(trimmed, translated);
}
function applyLoveLanguage() {
  document.documentElement.lang = loveLanguage;
  const page = document.body?.dataset.page || "home";
  if (page === "movie") {
    document.title = loveT("LoveStory — Birga kino") === "LoveStory — Birga kino" && loveLanguage === "uz"
      ? "LoveStory — Birga kino"
      : loveLanguage === "en" ? "LoveStory — Watch together" : loveLanguage === "ru" ? "LoveStory — Кино вместе" : "LoveStory — Birga kino";
  } else if (page === "admin") {
    document.title = loveLanguage === "en" ? "LoveStory — Super Admin" : loveLanguage === "ru" ? "LoveStory — Super Admin" : "LoveStory — Super Admin";
  } else {
    document.title = loveLanguage === "en" ? "LoveStory — Two hearts, one story" : loveLanguage === "ru" ? "LoveStory — Два сердца, одна история" : "LoveStory — Ikki qalb, bitta hikoya";
  }
  document.querySelectorAll("[data-lang]").forEach(btn => {
    const active = btn.dataset.lang === loveLanguage;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (node.parentElement?.closest("script,style,textarea")) continue;
    if (!node.__loveOriginal) node.__loveOriginal = node.nodeValue;
    node.nodeValue = translateTextValue(node.__loveOriginal);
  }
  document.querySelectorAll("[placeholder]").forEach(el => {
    if (!el.dataset.lovePlaceholder) el.dataset.lovePlaceholder = el.getAttribute("placeholder");
    el.setAttribute("placeholder", loveT(el.dataset.lovePlaceholder));
  });
  document.querySelectorAll("[aria-label]").forEach(el => {
    if (!el.dataset.loveAria) el.dataset.loveAria = el.getAttribute("aria-label");
    el.setAttribute("aria-label", loveT(el.dataset.loveAria));
  });
  document.querySelectorAll("[title]").forEach(el => {
    if (!el.dataset.loveTitle) el.dataset.loveTitle = el.getAttribute("title");
    el.setAttribute("title", loveT(el.dataset.loveTitle));
  });
}
function setLoveLanguage(lang) {
  loveLanguage = ["uz", "en", "ru"].includes(lang) ? lang : "uz";
  localStorage.setItem(LOVE_LANG_KEY, loveLanguage);
  localStorage.setItem(LOVE_LANG_CHOSEN_KEY, "1");
  applyLoveLanguage();
  if (typeof applyMovieLanguage === "function") applyMovieLanguage();
  if (typeof renderLoveAnnouncements === "function") renderLoveAnnouncements();
  if (typeof renderCouple === "function" && typeof currentCouple !== "undefined" && currentCouple) renderCouple();
  if (typeof renderMemories === "function" && typeof memories !== "undefined") renderMemories();
  if (typeof renderStoryFeatures === "function") renderStoryFeatures();
  window.dispatchEvent(new CustomEvent("lovestory:language", { detail: loveLanguage }));
}
function bindLanguageSwitcher() {
  document.querySelectorAll("[data-lang]").forEach(btn => {
    btn.addEventListener("click", () => setLoveLanguage(btn.dataset.lang));
  });
}
function setupLanguageEntry() {
  const entry = document.getElementById("languageEntry");
  const chosen = localStorage.getItem(LOVE_LANG_CHOSEN_KEY) || localStorage.getItem(LOVE_LANG_KEY);
  if (!entry) {
    applyLoveLanguage();
    return;
  }
  entry.addEventListener("cancel", e => e.preventDefault());
  entry.querySelectorAll("[data-entry-language]").forEach(button => {
    button.addEventListener("click", () => {
      setLoveLanguage(button.dataset.entryLanguage);
      entry.dataset.chosen = "true";
      entry.close();
      if (typeof loadLoveAnnouncements === "function") loadLoveAnnouncements();
    });
  });
  if (chosen) {
    entry.dataset.chosen = "true";
    applyLoveLanguage();
    if (typeof loadLoveAnnouncements === "function") loadLoveAnnouncements();
    return;
  }
  entry.showModal();
  [...entry.querySelectorAll("button")].find(button => button.dataset.entryLanguage === loveLanguage)?.focus();
  applyLoveLanguage();
}
document.addEventListener("DOMContentLoaded", () => {
  bindLanguageSwitcher();
  setupLanguageEntry();
});
