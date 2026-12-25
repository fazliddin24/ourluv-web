// LoveStory multi-couple app — based on the existing Supabase project.
const SUPABASE_URL = "https://gvfkanxylngfncnrprqa.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_l8cTyjzleMVcPdG8D61oZQ_b0vjK2PI";
const BUCKET = "love-media";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = (id) => document.getElementById(id);

let currentUser = null;
let currentCouple = null;
let currentProfile = null;
let coupleProfiles = new Map();
let coupleNames = [];
let memories = [];
let authMode = "login";
let lightboxIndex = 0;
let lightboxList = [];
let toastTimer = null;
let inviteCode = new URLSearchParams(location.search).get("invite") || "";


// Lightweight client-side localization. Preference is remembered between visits.
const LOVE_LANG_KEY = "lovestory_language";
let loveLanguage = localStorage.getItem(LOVE_LANG_KEY) || "uz";
const LOVE_TRANSLATIONS = {
"♥ LOVESTORY YANGILIKLARI": ["♥ LOVESTORY NEWS", "♥ НОВОСТИ LOVESTORY"],
"LoveStory bosh sahifa":["LoveStory home","Главная LoveStory"],"E’lonni yopish":["Close announcement","Закрыть объявление"],"Choose language":["Choose language","Выберите язык"],"Language":["Language","Язык"],
"♥ SAYT TEST REJIMIDA ISHLAMOQDA":["♥ WEBSITE IN BETA","♥ САЙТ В ТЕСТОВОМ РЕЖИМЕ"],"♡ LOVE STORY — BETA":["♡ LOVE STORY — BETA","♡ LOVE STORY — БЕТА"],
"YOUR LITTLE WORLD":["YOUR LITTLE WORLD","ВАШ МАЛЕНЬКИЙ МИР"],"SODDA. SHAXSIY. SIZNIKI.":["SIMPLE. PRIVATE. YOURS.","ПРОСТО. ЛИЧНО. ВАШЕ."],"WELCOME TO LOVESTORY":["WELCOME TO LOVESTORY","ДОБРО ПОЖАЛОВАТЬ В LOVESTORY"],"YOUR PRIVATE SPACE":["YOUR PRIVATE SPACE","ВАШЕ ЛИЧНОЕ ПРОСТРАНСТВО"],"LET'S MAKE IT YOURS":["LET'S MAKE IT YOURS","СОЗДАЙТЕ СВОЙ МИР"],"OUR LOVE STORY":["OUR LOVE STORY","НАША ИСТОРИЯ ЛЮБВИ"],"SHARE YOUR LITTLE WORLD":["SHARE YOUR LITTLE WORLD","ПОДЕЛИТЕСЬ ВАШИМ МИРОМ"],"THE LITTLE THINGS MATTER":["THE LITTLE THINGS MATTER","МЕЛОЧИ ИМЕЮТ ЗНАЧЕНИЕ"],
"Qanday ishlaydi?":["How it works?","Как это работает?"],"Kirish":["Log in","Войти"],"Chiqish":["Log out","Выйти"],
"Sayt test rejimida ishlamoqda":["The website is in beta","Сайт работает в тестовом режиме"],
"Ikki qalb.":["Two hearts.","Два сердца."],"Bitta hikoya.":["One story.","Одна история."],
"Eng qadrli lahzalaringiz, suratlaringiz va so‘zlaringiz uchun faqat ikkingizga tegishli kichik olam.":["A little world just for the two of you, for your most precious moments, photos and words.","Маленький мир только для вас двоих — для самых дорогих моментов, фотографий и слов."],
"O‘z Love Story’ingni yarat":["Create your Love Story","Создать свою Love Story"],"SODDA. SHAXSIY. SIZNIKI.":["SIMPLE. PRIVATE. YOURS.","ПРОСТО. ЛИЧНО. ВАШЕ."],
"Hikoyangizni birga yarating":["Create your story together","Создайте свою историю вместе"],"Hisob yarating":["Create an account","Создайте аккаунт"],
"Email orqali ro‘yxatdan o‘ting va o‘z makoningizni oching.":["Sign up with your email and open your private space.","Зарегистрируйтесь по электронной почте и откройте своё личное пространство."],
"Sevganingizni taklif qiling":["Invite your loved one","Пригласите любимого человека"],"Maxsus kod yoki havolani yuboring. Ikkinchi inson qo‘shilsin.":["Send a special code or link so your partner can join.","Отправьте специальный код или ссылку, чтобы ваш партнёр присоединился."],
"Xotiralarni jamlang":["Collect your memories","Собирайте воспоминания"],"Suratlar, videolar, audio va eng go‘zal lahzalarni saqlang.":["Save photos, videos, audio and your most beautiful moments.","Сохраняйте фотографии, видео, аудио и самые прекрасные моменты."],
"Bu hikoya sizniki.":["This story is yours.","Эта история — ваша."],"Hisob yaratildi. Emailingizga yuborilgan tasdiqlash havolasini bosing, keyin tizimga kiring.":["Account created. Click the confirmation link sent to your email, then log in.","Аккаунт создан. Перейдите по ссылке подтверждения из письма, затем войдите."],"Ismingizni kiriting.":["Enter your name.","Введите имя."],"Amalni bajarib bo‘lmadi.":["The action could not be completed.","Не удалось выполнить действие."],"Shaxsiy makonni yuklashda xatolik.":["There was a problem loading your private space.","Не удалось загрузить ваше личное пространство."],"Hisobingiz vaqtincha cheklangan. LoveStory administratori bilan bog‘laning.":["Your account is temporarily restricted. Contact the LoveStory administrator.","Ваш аккаунт временно ограничен. Свяжитесь с администратором LoveStory."],"Kirish yoki yangi hisob yaratish orqali boshlang.":["Get started by logging in or creating a new account.","Начните, войдя в аккаунт или создав новый."],
"Ro‘yxatdan o‘tish":["Sign up","Регистрация"],"Ismingiz":["Your name","Ваше имя"],"Ismingizni kiriting":["Enter your name","Введите имя"],
"Email manzil":["Email address","Электронная почта"],"Parol":["Password","Пароль"],"Kamida 6 ta belgi":["At least 6 characters","Не менее 6 символов"],"Hisob yaratish ♡":["Create account ♡","Создать аккаунт ♡"],
"To‘liq ismingiz":["Full name","Полное имя"],"Username":["Username","Имя пользователя"],"Username yoki email":["Username or email","Имя пользователя или email"],"Masalan: Fazliddin Aminov":["e.g. Fazliddin Aminov","Например: Фазлиддин Аминов"],"masalan: fazliddin":["e.g. fazliddin","например: fazliddin"],"Username yoki email manzilingiz":["Your username or email","Ваш username или email"],"Username 3–24 belgidan iborat bo‘lsin: faqat kichik lotin harflari, raqam va _ ishlating.":["Username must be 3–24 characters: lowercase Latin letters, numbers and _ only.","Имя пользователя должно содержать 3–24 символа: только строчные латинские буквы, цифры и _ ."],"To‘g‘ri email manzil kiriting.":["Enter a valid email address.","Введите корректный адрес электронной почты."],"Username yoki email manzilini kiriting.":["Enter your username or email.","Введите имя пользователя или email."],"Bu username band qilingan. Boshqasini tanlang.":["That username is already taken. Choose another.","Это имя пользователя уже занято. Выберите другое."],"Hisob yaratildi. Emailingizga yuborilgan tasdiqlash havolasini bosing, keyin username yoki email bilan kiring.":["Account created. Confirm your email using the link we sent, then log in with your username or email.","Аккаунт создан. Подтвердите email по ссылке из письма, затем войдите по имени пользователя или email."],"Username yoki parol noto‘g‘ri, yoxud email tasdiqlanmagan.":["Incorrect username or password, or email not confirmed.","Неверное имя пользователя или пароль, либо email не подтверждён."],
"Faqat sizlar uchun":["Only for the two of you","Только для вас двоих"],"O‘z Love Story’ingni yarat":["Create your Love Story","Создать свою Love Story"],
"Ismlaringizni va hikoyangiz boshlangan sanani kiriting.":["Enter your names and the date your story began.","Введите ваши имена и дату начала вашей истории."],"Sizga taklif yuborilgan ko‘rinadi. Kodni tasdiqlang yoki yangi hikoya yarating.":["It looks like you received an invitation. Confirm the code or create a new story.","Похоже, вы получили приглашение. Подтвердите код или создайте новую историю."],
"Sizning ismingiz":["Your name","Ваше имя"],"Juftingizning ismi":["Your partner’s name","Имя партнёра"],"Masalan: Ali":["e.g. Alex","Например: Алекс"],"Masalan: Madina":["e.g. Maria","Например: Мария"],
"Hikoyangiz boshlangan sana":["The date your story began","Дата начала вашей истории"],"Hikoyangiz haqida":["About your story","О вашей истории"],"(ixtiyoriy)":["(optional)","(необязательно)"],"Qanday tanishgansiz? Bu yerga o‘z hikoyangizni yozing...":["How did you meet? Write your story here...","Как вы познакомились? Напишите вашу историю здесь..."],
"Bizning hikoyamizni yaratish ♥":["Create our story ♥","Создать нашу историю ♥"],"yoki":["or","или"],"Sizga yuborilgan taklif kodini kiriting":["Enter the invitation code you received","Введите полученный код приглашения"],"Masalan: A1B2C3D4":["e.g. A1B2C3D4","Например: A1B2C3D4"],"Taklifga qo‘shilish":["Join the invitation","Присоединиться по приглашению"],
"Salom,":["Hello,","Привет,"],"Sizning hikoyangiz":["Your story","Ваша история"],"Bizning hikoyamiz. Avvalgi xotiralarimiz shu yerda saqlanadi.":["Our story. Our memories are kept here.","Наша история. Здесь хранятся наши воспоминания."],
"Juftingizni taklif qiling":["Invite your partner","Пригласите партнёра"],"Kodni yuboring. U ro‘yxatdan o‘tib, shu hikoyaga qo‘shila oladi.":["Send the code. They can sign up and join this story.","Отправьте код. Партнёр сможет зарегистрироваться и присоединиться к этой истории."],"Kodni nusxalash":["Copy code","Скопировать код"],"Taklif havolasini nusxalash":["Copy invitation link","Скопировать ссылку-приглашение"],
"Bizning xotiralar":["Our memories","Наши воспоминания"],"Har bir surat — bir hikoya.":["Every photo tells a story.","Каждая фотография — это история."],"Yangi xotira qo‘shish":["Add a new memory","Добавить воспоминание"],"＋ Faylni tanlang":["＋ Choose a file","＋ Выбрать файл"],"Rasm, video yoki audio · maksimal 50 MB":["Image, video or audio · max 50 MB","Фото, видео или аудио · максимум 50 МБ"],"Xotira nomi":["Memory title","Название воспоминания"],"Birinchi uchrashuvimiz":["Our first meeting","Наша первая встреча"],"Sana":["Date","Дата"],"Bu lahza haqida yozing":["Write about this moment","Расскажите об этом моменте"],"Nimani his qilgandingiz?":["What did you feel?","Что вы чувствовали?"],"Xotirani saqlash ♥":["Save memory ♥","Сохранить воспоминание ♥"],"Eng yangilari":["Newest first","Сначала новые"],"Eng eskilari":["Oldest first","Сначала старые"],"Birinchi xotirangizni qo‘shing. ♡":["Add your first memory. ♡","Добавьте своё первое воспоминание. ♡"],
"Joylagan:":["Posted by:","Добавил(а):"],"Xotira ko‘rish":["View memory","Просмотр воспоминания"],"Yopish":["Close","Закрыть"],"Kim yozmoqda?":["Who is writing?","Кто пишет?"],"Mehrli izoh...":["A lovely comment...","Тёплый комментарий..."],"Izoh yuborish":["Send comment","Отправить комментарий"],"To‘liq o‘qish ↗":["Read more ↗","Читать полностью ↗"],"LOVESTORY YANGILIKLARI":["LOVESTORY NEWS","НОВОСТИ LOVESTORY"],
"Birga kino":["Watch together","Кино вместе"],
"Masofada bo‘lsangiz ham, bir vaqtda kino tomosha qilish uchun kichik makoningiz.":["Your little space to watch a movie together, even when you're far apart.","Ваше маленькое пространство, чтобы смотреть кино одновременно, даже на расстоянии."],
"♥ Xona yaratish":["♥ Create room","♥ Создать комнату"],
"Xonaga qo‘shilish":["Join room","Присоединиться к комнате"],
"SIZNING 6 BELGILI XONA KODINGIZ":["YOUR 6-CHARACTER ROOM CODE","ВАШ 6-СИМВОЛЬНЫЙ КОД КОМНАТЫ"],
"Kodni nusxalash":["Copy code","Скопировать код"],
"Bu hozircha dizayn va xona kodi prototipi. Haqiqiy ikki qurilmali video ulanish keyingi integratsiyada yoqiladi.":["This is currently a room-code prototype. Video connection between two devices will be enabled in a later integration.","Пока это прототип интерфейса и кода комнаты. Видеосвязь между двумя устройствами будет добавлена на следующем этапе."],
"Juftingiz yuborgan kod":["Code sent by your partner","Код, который отправил ваш партнёр"],
"Xonaga kirish":["Enter room","Войти в комнату"],
"✦ Xona kodi 6 ta harf va raqamdan tuziladi. Video fayl/havola va sinxron tomosha qilish imkoniyati keyingi bosqichda ulanadi.":["✦ The room code contains 6 letters and numbers. Video files/links and synchronized playback will be added in the next stage.","✦ Код комнаты состоит из 6 букв и цифр. Видео и синхронный просмотр будут добавлены на следующем этапе."]
};
Object.assign(LOVE_TRANSLATIONS, {
"XONA KODI":["ROOM CODE","КОД КОМНАТЫ"],"Fayl tanlash":["Choose file","Выбрать файл"],"Yuklash":["Load","Загрузить"],
"yoki video havolasi (https://...mp4)":["or a video link (https://...mp4)","или ссылка на видео (https://...mp4)"],
"Ikkalangiz bir xil film faylini tanlang. Play, pauza va surish avtomatik sinxronlanadi.":["Both of you pick the same movie file. Play, pause and seeking sync automatically.","Выберите один и тот же файл фильма. Пуск, пауза и перемотка синхронизируются автоматически."],
"Juftingizni kutyapmiz…":["Waiting for your partner…","Ждём вашего партнёра…"]
});
function loveT(uz) {
  if (loveLanguage === "uz") return uz;
  const entry = LOVE_TRANSLATIONS[uz];
  return entry ? entry[loveLanguage === "en" ? 0 : 1] : uz;
}
function translateTextValue(value) {
  const raw = value;
  const trimmed = raw.trim();
  if (!trimmed) return raw;
  let translated = loveT(trimmed);
  if (translated === trimmed && trimmed.startsWith("Birgalikdagi sana: ")) translated = (loveLanguage === "en" ? "Together since: " : loveLanguage === "ru" ? "Вместе с: " : "Birgalikdagi sana: ") + trimmed.slice("Birgalikdagi sana: ".length);
  if (translated === trimmed && trimmed.startsWith("kundan beri birgasiz")) translated = loveLanguage === "en" ? "days together" : loveLanguage === "ru" ? "дней вместе" : trimmed;
  if (translated === trimmed && /^\d+ TA XOTIRA$/.test(trimmed)) translated = loveLanguage === "en" ? `${trimmed.match(/^\d+/)[0]} MEMORIES` : loveLanguage === "ru" ? `${trimmed.match(/^\d+/)[0]} ВОСПОМИНАНИЙ` : trimmed;
  if (translated === trimmed && trimmed.startsWith("IZOHLAR · ")) translated = (loveLanguage === "en" ? "COMMENTS · " : loveLanguage === "ru" ? "КОММЕНТАРИИ · " : "IZOHLAR · ") + trimmed.split("·").slice(1).join("·").trim();
  if (translated === trimmed && trimmed.startsWith("Salom, ")) translated = (loveLanguage === "en" ? "Hello, " : loveLanguage === "ru" ? "Привет, " : "Salom, ") + trimmed.slice(6);
  return raw.replace(trimmed, translated);
}
function applyLoveLanguage() {
  const selector = $("languageSelect");
  if (selector) selector.value = loveLanguage;
  document.documentElement.lang = loveLanguage;
  document.title = loveLanguage === "en" ? "LoveStory — Two hearts, one story" : loveLanguage === "ru" ? "LoveStory — Два сердца, одна история" : "LoveStory — Ikki qalb, bitta hikoya";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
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
}
function applyMovieLanguage() {
  const byId = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  // Restore localized labels that may have been changed by button actions.
  const copyBtn = document.getElementById("copyMovieRoomCode");
  if (copyBtn && !copyBtn.dataset.copied) copyBtn.textContent = loveT("Kodni nusxalash");
  if (copyBtn?.dataset.copied === "true") copyBtn.textContent = movieMessage("copied");
  const hint = document.getElementById("movieHostHint");
  if (hint && hint.dataset.messageKey === "created") hint.textContent = movieMessage("created");
  const joinMsg = document.getElementById("movieJoinMessage");
  if (joinMsg?.dataset.messageKey) joinMsg.textContent = movieMessage(joinMsg.dataset.messageKey);
}
function setLoveLanguage(lang) {
  loveLanguage = ["uz","en","ru"].includes(lang) ? lang : "uz";
  localStorage.setItem(LOVE_LANG_KEY, loveLanguage);
  applyLoveLanguage();
  applyMovieLanguage();
  renderLoveAnnouncements();
}
document.addEventListener("DOMContentLoaded", () => {
  const entry = $("languageEntry"); if (entry) { entry.addEventListener("cancel", e => e.preventDefault()); entry.querySelectorAll("[data-entry-language]").forEach(button => button.addEventListener("click", () => { setLoveLanguage(button.dataset.entryLanguage); entry.dataset.chosen = "true"; entry.close(); loadLoveAnnouncements(); })); entry.showModal(); [...entry.querySelectorAll("button")].find(button => button.dataset.entryLanguage === loveLanguage)?.focus(); }
    applyLoveLanguage();
});

// First-party, privacy-light analytics: random browser ID, no names/emails/IPs stored here.
function getLoveVisitorId() {
  try {
    let id = localStorage.getItem("lovestory_visitor_id");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("lovestory_visitor_id", id); }
    return id;
  } catch (_) { return crypto.randomUUID(); }
}
const loveVisitorId = getLoveVisitorId();
async function recordLoveVisit() {
  try { await supabaseClient.rpc("record_love_visitor", { p_visitor_key: loveVisitorId }); }
  catch (error) { console.debug("Visitor analytics unavailable:", error.message); }
}
async function recordLoveActivity() {
  if (!currentUser) return;
  try { await supabaseClient.rpc("record_love_activity"); }
  catch (error) { console.debug("Activity analytics unavailable:", error.message); }
}
recordLoveVisit();
setInterval(recordLoveVisit, 5 *  60 * 1000);
setInterval(recordLoveActivity, 60 * 1000);


function toast(text) {
  const el = $("toast");
  if (!el) return;
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}
function showMessage(id, text) {
  const el = $(id);
  if (el) el.textContent = text || "";
}
function setBusy(button, busy, busyText) {
  if (!button) return;
  if (busy) {
    button.dataset.originalText ||= button.textContent;
    button.disabled = true;
    button.textContent = busyText;
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText || button.textContent;
  }
}
function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[ch]);
}
function formatDate(value) {
  const locale = loveLanguage === "en" ? "en-US" : loveLanguage === "ru" ? "ru-RU" : "uz-UZ";
  return new Date(`${value}T00:00:00`).toLocaleDateString(locale, { day:"numeric",month:"long",year:"numeric" });
}
function setAuthMode(mode) {
  authMode = mode;
  document.querySelectorAll("[data-auth-tab]").forEach(btn =>
    btn.classList.toggle("active", btn.dataset.authTab === mode)
  );
  $("displayNameWrap").classList.toggle("hidden", mode !== "signup");
  $("usernameWrap").classList.toggle("hidden", mode !== "signup");
  $("signupEmailWrap").classList.toggle("hidden", mode !== "signup");
  $("loginIdentifierWrap").classList.toggle("hidden", mode === "signup");
  $("displayName").required = mode === "signup";
  $("username").required = mode === "signup";
  $("signupEmail").required = mode === "signup";
  $("identifier").required = mode !== "signup";
  $("password").autocomplete = mode === "signup" ? "new-password" : "current-password";
  $("identifier").disabled = mode === "signup";
  $("signupEmail").disabled = mode !== "signup";
  $("username").disabled = mode !== "signup";
  $("displayName").disabled = mode !== "signup";
  $("identifier").value = mode === "login" ? $("identifier").value : "";
  const submit = $("authSubmit");
  if (submit) {
    const label = mode === "signup" ? "Hisob yaratish ♡" : "Kirish ♡";
    submit.dataset.originalText = loveT(label);
    submit.textContent = loveT(label);
  }
  $("authMessage") && ($("authMessage").textContent = "");
}
document.querySelectorAll("[data-auth-tab]").forEach(btn =>
  btn.addEventListener("click", () => setAuthMode(btn.dataset.authTab))
);
setAuthMode("login");

function updateTopNav() {
  $("publicNav").classList.toggle("hidden", !!currentUser);
  $("userNav").classList.toggle("hidden", !currentUser);
  $("userEmail").textContent = currentUser?.user_metadata?.display_name || currentProfile?.display_name || "Foydalanuvchi";
}
function showWorkspace(show) {
  $("workspace").classList.toggle("hidden", !show);
  $("auth").classList.toggle("hidden", !!show);
  $("how").classList.toggle("hidden", !!show);
  $("home").classList.toggle("hidden", !!show);
}
function renderNoCouple() {
  $("setupPanel").classList.remove("hidden");
  if ($("partnerOne")) $("partnerOne").value = currentProfile?.display_name || "";
  $("couplePanel").classList.add("hidden");
  $("setupTitle").textContent = "O‘z Love Story’ingni yarat";
  $("setupDescription").textContent = inviteCode
    ? "Sizga taklif yuborilgan ko‘rinadi. Kodni tasdiqlang yoki yangi hikoya yarating."
    : "Ismlaringizni va hikoyangiz boshlangan sanani kiriting.";
  if (inviteCode) $("inviteCode").value = inviteCode;
  applyLoveLanguage();
}
const workspaceKey = "lovestory.workspace.v1:" + SUPABASE_URL;
function clearWorkspaceCache() {
  try { localStorage.removeItem(workspaceKey); } catch {}
}
supabaseClient.auth.onAuthStateChange(event => {
  if (event === "SIGNED_OUT") clearWorkspaceCache();
});
function readWorkspaceCache(user, couple) {
  try {
    const saved = JSON.parse(localStorage.getItem(workspaceKey));
    if (couple && saved?.userId === user.id && saved.coupleId === couple.id &&
        (!saved.loginAt || saved.loginAt === user.last_sign_in_at) &&
        Array.isArray(saved.names) && Array.isArray(saved.items) &&
        saved.items.every(item => item.couple_id === couple.id &&
          /^[\da-f-]+$/i.test(item.id) && (!item.mediaUrl || item.mediaUrl.startsWith(SUPABASE_URL + "/storage/")))) {
      // Older caches used "expires" for both metadata and signed media URLs.
      saved.mediaExpiresAt ??= saved.expires || 0;
      if (saved.mediaExpiresAt <= Date.now()) {
        for (const item of saved.items) item.mediaUrl = "";
      }
      return saved;
    }
  } catch {}
  clearWorkspaceCache();
  return null;
}
function fetchMembership(user) {
  return supabaseClient
    .from("couple_members")
    .select("couple_id,couples(*,couple_members(user_id,role,joined_at))")
    .eq("user_id", user.id).maybeSingle();
}
async function loadCurrentCouple(result) {
  const user = currentUser;
  const { data: membership, error } = result || await fetchMembership(user);
  if (currentUser !== user) return;
  if (error) throw error;
  const couple = membership?.couples;
  if (membership && !couple) throw new Error("Juftlik ma’lumotlari topilmadi.");
  const cached = readWorkspaceCache(user, couple);
  if (cached) {
    currentCouple = couple;
    coupleNames = cached.names;
    currentProfile = { user_id: user.id, display_name: cached.name };
    memories = cached.items;
    $("setupPanel").classList.add("hidden");
    $("couplePanel").classList.remove("hidden");
    $("inviteCard").classList.add("hidden");
    renderCouple();
    renderMemories();
  }
  const members = (couple?.couple_members || []).slice()
    .sort((a,b) => Date.parse(a.joined_at) - Date.parse(b.joined_at));
  const memberIds = [...new Set([user.id, ...members.map(m => m.user_id)])];
  const { data: profiles, error: profilesError } = await supabaseClient
    .from("love_profiles").select("user_id,display_name").in("user_id", memberIds);
  if (currentUser !== user) return;
  if (profilesError) throw profilesError;
  coupleProfiles = new Map((profiles || []).map(profile => [profile.user_id, profile]));
  const ownProfile = coupleProfiles.get(user.id);
  currentProfile = ownProfile || {
    user_id: currentUser.id,
    display_name: currentUser.user_metadata?.display_name || "Foydalanuvchi"
  };
  $("welcomeName").textContent = currentProfile.display_name;
  if ($("partnerOne")) $("partnerOne").value = currentProfile.display_name || "";
  updateTopNav();

  currentCouple = couple || null;
  if (!couple) {
    renderNoCouple();
    return;
  }
  const owner = (members || []).find(member => member.role === "owner") || (members || [])[0];
  const partner = (members || []).find(member => member.user_id !== owner?.user_id);
  const ownerName = coupleProfiles.get(owner?.user_id)?.display_name || currentCouple.partner_one_name;
  const partnerName = partner
    ? (coupleProfiles.get(partner.user_id)?.display_name || currentCouple.partner_two_name)
    : currentCouple.partner_two_name;
  coupleNames = [ownerName, partnerName];

  $("setupPanel").classList.add("hidden");
  $("couplePanel").classList.remove("hidden");
  if (!cached || JSON.stringify(cached.names) !== JSON.stringify(coupleNames)) renderCouple();
  $("inviteCard").classList.add("hidden");
  await Promise.all([loadMemories(cached), members.length < 2 && refreshInvite()]);
}
// Canvas particle cover adapted from the supplied For You animation.
// It keeps the starfield alive and renders the couple names in glowing Pinyon Script.
let coupleCanvasFrame = 0;
let coupleCanvasObserver = null;
function startCoupleCanvas(names) {
  const canvas = $("coupleCanvas");
  if (!canvas) return;
  if (coupleCanvasFrame) cancelAnimationFrame(coupleCanvasFrame);
  if (coupleCanvasObserver) coupleCanvasObserver.disconnect();
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const name = (names || []).filter(Boolean).join(" & ") || "Our Love Story";
  const stars = Array.from({length: 150}, () => ({x:Math.random(),y:Math.random(),r:Math.random()<.1?1.8:.55+Math.random()*.8,a:.18+Math.random()*.58,s:.45+Math.random()*1.5,p:Math.random()*Math.PI*2}));
  // Move nearby stars away from a mouse or a touch.
  const cover = canvas.parentElement;
  const nudgeStars = event => { if (reduceMotion) return; const rect = canvas.getBoundingClientRect(); if (!rect.width || !rect.height) return; const x = event.clientX - rect.left, y = event.clientY - rect.top; for (const star of stars) { const dx = star.x * rect.width - x, dy = star.y * rect.height - y, distance = Math.hypot(dx, dy); if (distance < 100) { const angle = distance < 1 ? Math.random() * Math.PI * 2 : Math.atan2(dy, dx), force = (1 - distance / 100) * 3; star.vx = Math.max(-5, Math.min(5, (star.vx || 0) + Math.cos(angle) * force)); star.vy = Math.max(-5, Math.min(5, (star.vy || 0) + Math.sin(angle) * force)); } } };
  if (cover) { cover.onpointermove = nudgeStars; cover.onpointerdown = nudgeStars; }
  const dust = Array.from({length:34}, () => ({x:Math.random(),y:Math.random(),vx:(Math.random()-.5)*.00022,vy:(Math.random()-.5)*.00018,r:.7+Math.random()*2.1,a:.12+Math.random()*.38,p:Math.random()*6.28,h:Math.random()<.72?340:28}));
  const sparkles = Array.from({length:9},()=>({x:Math.random(),y:Math.random(),phase:Math.random()*6.28,speed:.4+Math.random()*1.2,size:1+Math.random()*2}));
  let w=0,h=0,dpr=1,last=0,t=0,lastPaint=0;
  function resize(){const rect=canvas.getBoundingClientRect();w=Math.max(1,rect.width);h=Math.max(1,rect.height);dpr=Math.min(window.devicePixelRatio||1,1.5);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  function draw(ts){
    if(!reduceMotion && ts-lastPaint<33){coupleCanvasFrame=requestAnimationFrame(draw);return;}
    const dt=Math.min(2,(ts-last)/16.667||1);last=ts;lastPaint=ts;t=ts/1000;
    ctx.clearRect(0,0,w,h);
    // Slow breathing radial glow, not a static background image.
    const pulse=reduceMotion?0.5:.5+.5*Math.sin(t*.55);
    const glow=ctx.createRadialGradient(w*.5,h*.43,2,w*.5,h*.43,Math.max(w,h)*.72);
    glow.addColorStop(0,`rgba(255,105,151,${.105+pulse*.055})`);glow.addColorStop(.48,"rgba(92,38,83,.13)");glow.addColorStop(1,"rgba(5,4,12,.04)");ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    if (!reduceMotion) for (const s of stars) { s.x += (s.vx || 0) * dt / w; s.y += (s.vy || 0) * dt / h; if (s.x < 0 || s.x > 1 || s.y < 0 || s.y > 1) { s.x = .04 + Math.random() * .92; s.y = .04 + Math.random() * .92; s.vx = 0; s.vy = 0; } else { s.vx = (s.vx || 0) * Math.pow(.9, dt); s.vy = (s.vy || 0) * Math.pow(.9, dt); } }
    for (const s of stars) { const tw = reduceMotion ? .55 : (.45 + .55 * (.5 + .5 * Math.sin(t * s.s + s.p))); const energy = reduceMotion ? 0 : Math.min(1, Math.hypot(s.vx || 0, s.vy || 0) / 3); ctx.globalAlpha = Math.min(1, s.a * tw + energy * .4); ctx.fillStyle = "#ffe8ef"; ctx.shadowColor = "#ff9db9"; ctx.shadowBlur = (s.r > 1.05 ? 3 : 0) + energy * 8; ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r * 1.15 + energy * .8, 0, Math.PI * 2); ctx.fill(); }
    ctx.shadowBlur=0;
    for(const p of dust){if(!reduceMotion){p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<0)p.x=1;if(p.x>1)p.x=0;if(p.y<0)p.y=1;if(p.y>1)p.y=0;}const tw=reduceMotion?.65:(.55+.45*Math.sin(t*1.4+p.p));ctx.globalAlpha=p.a*tw;ctx.fillStyle=`hsla(${p.h},85%,${p.h===28?78:76}%,1)`;ctx.shadowColor=p.h===28?"#ffc18c":"#ff6b9a";ctx.shadowBlur=2;ctx.beginPath();ctx.arc(p.x*w,p.y*h,p.r,0,Math.PI*2);ctx.fill();}
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    // Living calligraphic couple names, with rose-gold gradient and a moving light sweep.
    let fontSize=Math.min(w*.092,Math.max(30,Math.min(68,h*.19)));
    ctx.textAlign="center";ctx.textBaseline="middle";ctx.font=`${fontSize}px "Pinyon Script", "Snell Roundhand", cursive`;
    const measured=ctx.measureText(name);
    if(measured.width>w*.88){fontSize*= (w*.88)/measured.width;ctx.font=`${fontSize}px "Pinyon Script", "Snell Roundhand", cursive`;}
    const displayName=name;const titleY=h*.49;
    const grad=ctx.createLinearGradient(w*.12,0,w*.88,0);grad.addColorStop(0,"#ffd7a5");grad.addColorStop(.48,"#ff9fbd");grad.addColorStop(1,"#ffe0b0");
    ctx.globalAlpha=.82;ctx.fillStyle=grad;ctx.shadowColor="rgba(255,65,115,.75)";ctx.shadowBlur=fontSize*.22;ctx.fillText(displayName,w/2,titleY);
    ctx.globalAlpha=1;ctx.shadowBlur=fontSize*.07;ctx.fillText(displayName,w/2,titleY);ctx.shadowBlur=0;
    if(!reduceMotion){const sweep=(t*.19)%1.5-.25;if(sweep>=0&&sweep<=1){const x0=w*.08,x1=w*.92;const shine=ctx.createLinearGradient(x0,0,x1,0);shine.addColorStop(0,"rgba(255,255,255,0)");shine.addColorStop(Math.max(0,sweep-.06),"rgba(255,255,255,0)");shine.addColorStop(sweep,"rgba(255,255,255,.92)");shine.addColorStop(Math.min(1,sweep+.06),"rgba(255,255,255,0)");shine.addColorStop(1,"rgba(255,255,255,0)");ctx.fillStyle=shine;ctx.fillText(displayName,w/2,titleY);}}
    // Small four-point glints drift and blink around the names.
    for(const sp of sparkles){const x=sp.x*w,y=sp.y*h,life=reduceMotion?.4:(.5+.5*Math.sin(t*sp.speed+sp.phase)),r=sp.size*(.35+life);ctx.globalAlpha=.12+life*.55;ctx.fillStyle="#fff3dc";ctx.shadowColor="#ffb6ca";ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(x,y-r*2);ctx.lineTo(x+r*.42,y);ctx.lineTo(x,y+r*2);ctx.lineTo(x-r*.42,y);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(x-r*1.2,y);ctx.lineTo(x+r*1.2,y);ctx.moveTo(x,y-r*1.2);ctx.lineTo(x,y+r*1.2);ctx.strokeStyle="#fff0e8";ctx.lineWidth=.65;ctx.stroke();}
    ctx.globalAlpha=1;ctx.shadowBlur=0;
    if(!reduceMotion)coupleCanvasFrame=requestAnimationFrame(draw);
  }
  resize();
  if("ResizeObserver" in window){coupleCanvasObserver=new ResizeObserver(resize);coupleCanvasObserver.observe(canvas.parentElement);}else window.addEventListener("resize",resize,{passive:true});
  // Load the same calligraphic font family used by the supplied source.
  if(document.fonts?.load){document.fonts.load('68px "Pinyon Script"').catch(()=>{}).finally(()=>{coupleCanvasFrame=requestAnimationFrame(draw);});}
  else coupleCanvasFrame=requestAnimationFrame(draw);
}

function renderCouple() {
  if (!currentCouple) return;
  const [one, two] = coupleNames;
  $("coupleTitle").textContent = `${one} & ${two}`;
  startCoupleCanvas([one, two]);
  $("coupleStoryText").textContent = currentCouple.story || "";
  $("coupleSince").textContent = `Birgalikdagi sana: ${formatDate(currentCouple.start_date)}`;
  $("welcomeName").textContent = currentProfile?.display_name || currentUser?.user_metadata?.display_name || one;
  const start = new Date(`${currentCouple.start_date}T00:00:00`);
  const today = new Date(); today.setHours(0,0,0,0);
  $("daysTogether").textContent = Math.max(0, Math.round((today-start)/86400000)).toLocaleString(loveLanguage === "en" ? "en-US" : loveLanguage === "ru" ? "ru-RU" : "uz-UZ");
  applyLoveLanguage();
}
async function refreshInvite() {
  if (!currentCouple) return;
  const couple = currentCouple;
  const { data, error } = await supabaseClient.rpc("create_love_invitation", { p_couple_id: couple.id });
  if (currentCouple !== couple) return;
  if (error) {
    // If two members are already joined, hide invite controls rather than blocking the page.
    if (/ikki a|to‘liq|to'liq/i.test(error.message)) {
      $("inviteCard").classList.add("hidden");
      return;
    }
    console.error("Taklif kodi:", error);
    showMessage("inviteStatus", error.message);
    return;
  }
  $("inviteCard").classList.remove("hidden");
  $("inviteCodeDisplay").textContent = data;
  $("copyInviteBtn").dataset.code = data;
}
$("copyInviteBtn").addEventListener("click", async () => {
  const code = $("copyInviteBtn").dataset.code || $("inviteCodeDisplay").textContent;
  try {
    await navigator.clipboard.writeText(code);
    toast(loveLanguage === "en" ? "Invitation code copied ♡" : loveLanguage === "ru" ? "Код приглашения скопирован ♡" : "Taklif kodi nusxalandi ♡");
  } catch {
    toast(`Taklif kodi: ${code}`);
  }
});
$("copyInviteLinkBtn").addEventListener("click", async () => {
  const code=$("copyInviteBtn").dataset.code || $("inviteCodeDisplay").textContent;
  const url=`${location.origin}${location.pathname}?invite=${encodeURIComponent(code)}#auth`;
  try { await navigator.clipboard.writeText(url); toast(loveLanguage === "en" ? "Invitation link copied ♡" : loveLanguage === "ru" ? "Ссылка-приглашение скопирована ♡" : "Taklif havolasi nusxalandi ♡"); }
  catch { toast(url); }
});

$("authForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = $("authSubmit");
  setBusy(button, true, loveLanguage === "en" ? "Please wait..." : loveLanguage === "ru" ? "Подождите..." : "Kuting...");
  showMessage("authMessage", "");
  try {
    const password = $("password").value;
    if (authMode === "signup") {
      const displayName = $("displayName").value.trim();
      const username = $("username").value.trim().toLowerCase();
      const email = $("signupEmail").value.trim().toLowerCase();
      if (!displayName) throw new Error(loveT("Ismingizni kiriting."));
      if (!/^[a-z0-9_]{3,24}$/.test(username)) throw new Error(loveT("Username 3–24 belgidan iborat bo‘lsin: faqat kichik lotin harflari, raqam va _ ishlating."));
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error(loveT("To‘g‘ri email manzil kiriting."));
      // Username bandligini oldindan tekshiramiz (RPC yo'q bo'lsa jim o'tkazib yuboriladi).
      const { data: free, error: freeError } = await supabaseClient.rpc("love_username_available", { p_username: username });
      if (!freeError && free === false) throw new Error(loveT("Bu username band qilingan. Boshqasini tanlang."));
      const { data, error } = await supabaseClient.auth.signUp({
        email, password, options: { data: { display_name: displayName, username } }
      });
      if (error) throw error;
      if (!data.session) {
        showMessage("authMessage", loveT("Hisob yaratildi. Emailingizga yuborilgan tasdiqlash havolasini bosing, keyin username yoki email bilan kiring."));
        return;
      }
      currentUser = data.user;
      await afterLogin();
    } else {
      const identifier = $("identifier").value.trim();
      if (!identifier) throw new Error(loveT("Username yoki email manzilini kiriting."));
      // Older accounts may have no username lookup record.
      if (identifier.includes("@")) {
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: identifier.toLowerCase(), password
        });
        if (error) throw error;
        currentUser = data.user;
        await afterLogin();
        return;
      }
      const response = await fetch(`${SUPABASE_URL}/functions/v1/username_login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
        body: JSON.stringify({ identifier: identifier.toLowerCase(), password })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || loveT("Username yoki parol noto‘g‘ri, yoxud email tasdiqlanmagan."));
      const { data, error } = await supabaseClient.auth.setSession({
        access_token: result.access_token,
        refresh_token: result.refresh_token
      });
      if (error) throw error;
      currentUser = data.user;
      await afterLogin();
    }
  } catch (error) {
    console.error("Auth error:", error);
    const safeMessage = /invalid login credentials|user not found|email not confirmed|invalid password/i.test(error.message || "")
      ? loveT("Username yoki parol noto‘g‘ri, yoxud email tasdiqlanmagan.")
      : /duplicate key|unique constraint|love_login_identities_username_lower_uidx|database error saving new user/i.test(error.message || "")
        ? loveT("Bu username band qilingan. Boshqasini tanlang.")
        : (error.message || loveT("Amalni bajarib bo‘lmadi."));
    showMessage("authMessage", safeMessage);
  } finally {
    setBusy(button, false);
  }
});

async function checkLoveAccountAccess() {
  const { data, error } = await supabaseClient.rpc("love_is_user_blocked");
  if (error) throw error;
  if (data === true) {
    await supabaseClient.auth.signOut();
    currentUser = null;
    updateTopNav(); showWorkspace(false);
    throw new Error("Hisobingiz vaqtincha cheklangan. LoveStory administratori bilan bog‘laning.");
  }
}
let dismissedAnnouncementId = null; // Dismissal lasts only for this page visit.
let currentLoveAnnouncements = [];
function renderLoveAnnouncements() {
  const itemsHost = $("announcementItems");
  if (!itemsHost || !currentLoveAnnouncements.length) return;
  itemsHost.innerHTML = currentLoveAnnouncements.map(a => {
    const translated = a.translations?.[loveLanguage];
    const title = translated?.title || a.title;
    const body = translated?.body || a.body;
    return `<article class="announcement-item"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(body)}</p></article>`;
  }).join("");
}
function closeLoveAnnouncements() {
  const host = $("siteAnnouncements");
  if (!host) return;
  dismissedAnnouncementId = currentLoveAnnouncements[0]?.id || null;
  host.classList.add("hidden");
  host.setAttribute("aria-hidden", "true");
  document.body.classList.remove("announcement-open");
}
async function loadLoveAnnouncements() {
  if ($("languageEntry") && !$("languageEntry").dataset.chosen) return;
    const host = $("siteAnnouncements");
  const itemsHost = $("announcementItems");
  if (!host || !itemsHost) return;
  try {
    const { data, error } = await supabaseClient.rpc("love_get_announcements");
    if (error) throw error;
    const items = Array.isArray(data) ? data.slice(0, 1) : [];
    currentLoveAnnouncements = items;
    if (!items.length || items[0].id === dismissedAnnouncementId) {
      host.classList.add("hidden");
      host.setAttribute("aria-hidden", "true");
      document.body.classList.remove("announcement-open");
      return;
    }
    renderLoveAnnouncements();
    applyLoveLanguage();
    host.classList.remove("hidden");
    host.setAttribute("aria-hidden", "false");
    document.body.classList.add("announcement-open");
  } catch (error) { console.debug("Announcements unavailable:", error.message); }
}
document.querySelectorAll("[data-announcement-close]").forEach(el => el.addEventListener("click", closeLoveAnnouncements));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("siteAnnouncements")?.classList.contains("hidden")) closeLoveAnnouncements();
});
loadLoveAnnouncements();
document.addEventListener("visibilitychange", () => { if (!document.hidden) loadLoveAnnouncements(); });
setInterval(() => { if (!document.hidden) loadLoveAnnouncements(); }, 60000);

async function afterLogin() {
  const user = currentUser;
  const [, membership] = await Promise.all([checkLoveAccountAccess(), fetchMembership(user)]);
  if (currentUser !== user) return;
  recordLoveActivity();
  updateTopNav();
  showWorkspace(true);
  $("welcomeName").textContent = currentUser.user_metadata?.display_name || "Foydalanuvchi";
  try {
    await loadCurrentCouple(membership);
    if (inviteCode && !currentCouple) $("inviteCode").value = inviteCode;
    applyLoveLanguage();
  } catch (error) {
    console.error("Workspace error:", error);
    toast(error.message || "Shaxsiy makonni yuklashda xatolik.");
  }
}

$("logoutBtn").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();
  if (error) return toast(error.message);
  currentUser = null; currentCouple = null; currentProfile = null; coupleNames = []; memories = [];
  updateTopNav(); showWorkspace(false);
  $("couplePanel").classList.add("hidden");
  $("setupPanel").classList.add("hidden");
  $("memoryGrid").innerHTML = '<div class="empty-state">Birinchi xotirangizni qo‘shing. ♡</div>';
  location.hash = "";
});

$("createCoupleForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser) return;
  const button = $("createCoupleBtn");
  setBusy(button, true, "Yaratilmoqda...");
  try {
    const ownName = (currentProfile?.display_name || $("partnerOne").value).trim();
    if (!ownName) throw new Error("Profilingizda ism topilmadi. Avval profilingizni to‘ldiring.");
    const { data, error } = await supabaseClient.rpc("create_love_couple", {
      p_partner_one_name: ownName,
      p_partner_two_name: $("partnerTwo").value.trim(),
      p_start_date: $("coupleDate").value,
      p_story: $("coupleStory").value.trim()
    });
    if (error) throw error;
    inviteCode = "";
    await loadCurrentCouple();
    toast("Sizning Love Story’ingiz yaratildi! ♡");
  } catch (error) {
    console.error("Couple create:", error);
    showMessage("setupMessage", error.message);
  } finally {
    setBusy(button, false);
  }
});

$("joinCoupleForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const code = $("inviteCode").value.trim().toUpperCase();
  if (!code) return showMessage("setupMessage", "Taklif kodini kiriting.");
  const button = event.submitter || event.currentTarget.querySelector("button");
  setBusy(button, true, "Tekshirilmoqda...");
  try {
    const { error } = await supabaseClient.rpc("accept_love_invitation", { p_code: code });
    if (error) throw error;
    inviteCode = "";
    await loadCurrentCouple();
    toast("Juftlikka muvaffaqiyatli qo‘shildingiz! ♥");
  } catch (error) {
    console.error("Invite accept:", error);
    showMessage("setupMessage", error.message);
  } finally {
    setBusy(button, false);
  }
});

$("mediaFile").addEventListener("change", () => {
  const file = $("mediaFile").files[0];
  $("filePreview").textContent = file ? `${file.name} · ${(file.size/1048576).toFixed(1)} MB` : "";
});
$("memoryForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!currentUser || !currentCouple) return;
  const file = $("mediaFile").files[0];
  if (!file) return;
  if (file.size > 50*1024*1024) return showMessage("uploadMessage",loveLanguage === "en" ? "The file is larger than 50 MB." : loveLanguage === "ru" ? "Размер файла превышает 50 МБ." : "Fayl 50 MB dan katta.");
  if (!["image/","video/","audio/"].some(type => file.type.startsWith(type)))
    return showMessage("uploadMessage",loveLanguage === "en" ? "Only images, videos or audio can be uploaded." : loveLanguage === "ru" ? "Можно загружать только фото, видео или аудио." : "Faqat rasm, video yoki audio yuklash mumkin.");
  const button = $("saveMemory");
  setBusy(button,true,loveLanguage === "en" ? "Uploading..." : loveLanguage === "ru" ? "Загрузка..." : "Yuklanmoqda...");
  let uploadedPath = null;
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
    uploadedPath = `${currentUser.id}/${currentCouple.id}/${crypto.randomUUID()}-${safeName}`;
    const { error: uploadError } = await supabaseClient.storage.from(BUCKET).upload(uploadedPath,file,{
      upsert:false,contentType:file.type
    });
    if (uploadError) throw uploadError;
    const { error } = await supabaseClient.from("memories").insert({
      user_id:currentUser.id,couple_id:currentCouple.id,
      title:$("title").value.trim() || file.name,
      caption:$("caption").value.trim(),memory_date:$("memoryDate").value,
      file_path:uploadedPath,file_name:file.name,file_type:file.type
    });
    if (error) throw error;
    $("memoryForm").reset();
    $("memoryDate").valueAsDate = new Date();
    $("filePreview").textContent = "";
    await loadMemories();
    toast(loveLanguage === "en" ? "New memory saved ♥" : loveLanguage === "ru" ? "Новое воспоминание сохранено ♥" : "Yangi xotira saqlandi ♥");
  } catch (error) {
    console.error("Memory upload:",error);
    if (uploadedPath) await supabaseClient.storage.from(BUCKET).remove([uploadedPath]);
    showMessage("uploadMessage", error.message || (loveLanguage === "en" ? "Memory could not be saved." : loveLanguage === "ru" ? "Не удалось сохранить воспоминание." : "Xotira saqlanmadi."));
  } finally {
    setBusy(button,false);
  }
});

let memoryRequest = 0;
async function loadMemories(cached = null) {
  if (!currentCouple) return;
  const request = ++memoryRequest;
  const couple = currentCouple;
  const user = currentUser;
  // Refresh one-hour storage links early, independently of the workspace cache.
  const mediaExpiresAt = Date.now() + 55 * 60 * 1000;
  const { data, error } = await supabaseClient.from("memories")
    .select("*").eq("couple_id",couple.id).order("memory_date",{ascending:false});
  if (request !== memoryRequest || currentCouple !== couple || currentUser !== user) return;
  if (error) throw error;
  const rows = data || [];
  const reusable = new Map((cached?.items || []).map(item => [item.file_path, item.mediaUrl]));
  const reuseUrls = cached && cached.mediaExpiresAt > Date.now() && rows.every(row => reusable.get(row.file_path));
  if (rows.length) {
    const ids = rows.map(row => row.id);
    const [{ data: notes, error: noteError }, { data: signedList, error: signedError }] = await Promise.all([
      supabaseClient.from("comments")
        .select("id,memory_id,body,created_at,user_id,author_name").in("memory_id",ids)
        .order("created_at",{ascending:true}),
      reuseUrls ? {} : supabaseClient.storage.from(BUCKET).createSignedUrls(rows.map(item => item.file_path), 3600)
    ]);
    if (request !== memoryRequest || currentCouple !== couple || currentUser !== user) return;
    if (noteError) throw noteError;
    if (signedError) console.warn("Signed URLs:", signedError);
    const urlMap = reuseUrls ? reusable : new Map((signedList || []).map(entry => [entry.path, entry.signedUrl || ""]));
    const map = new Map();
    for (const note of notes || []) {
      const list = map.get(note.memory_id) || [];
      list.push(note); map.set(note.memory_id,list);
    }
    memories = rows.map(row => ({
      ...row, authorName: coupleProfiles.get(row.user_id)?.display_name || "Foydalanuvchi",
      comments: map.get(row.id) || [], mediaUrl: urlMap.get(row.file_path) || ""
    }));
  } else memories = [];
  try {
    localStorage.setItem(workspaceKey, JSON.stringify({
      userId: user.id, coupleId: couple.id, name: currentProfile.display_name,
      loginAt: user.last_sign_in_at, names: coupleNames, items: memories,
      mediaExpiresAt: reuseUrls ? cached.mediaExpiresAt : mediaExpiresAt
    }));
  } catch { clearWorkspaceCache(); }
  if (!cached || cached.name !== currentProfile.display_name ||
      JSON.stringify(cached.items) !== JSON.stringify(memories)) renderMemories();
}

function mediaMarkup(item) {
  if (!item.mediaUrl || /["<>]/.test(item.mediaUrl)) return '<div class="file-placeholder">♡</div>';
  if (item.file_type.startsWith("image/")) return `<img src="${item.mediaUrl}" alt="${escapeHtml(item.title)}" loading="lazy">`;
  if (item.file_type.startsWith("video/")) return `<video src="${item.mediaUrl}" controls preload="metadata"></video>`;
  if (item.file_type.startsWith("audio/")) return `<audio src="${item.mediaUrl}" controls></audio>`;
  return '<div class="file-placeholder">♡</div>';
}
function renderMemories() {
  const grid = $("memoryGrid");
  const sort = $("sortSelect").value;
  const list = [...memories].sort((a,b)=>sort==="newest"
    ? new Date(b.memory_date)-new Date(a.memory_date)
    : new Date(a.memory_date)-new Date(b.memory_date));
  $("memoryCount").textContent = `${list.length} TA XOTIRA`;
  if (!list.length) {
    grid.innerHTML = '<div class="empty-state">Birinchi xotirangizni qo‘shing. ♡</div>';
    applyLoveLanguage();
    return;
  }
  grid.innerHTML = list.map(item=>{
    const comments = item.comments || [];
    return `<article class="memory-card" data-memory-id="${item.id}">
      <div class="media-wrap">${mediaMarkup(item)}</div>
      <div class="memory-body">
        <div class="memory-date">${formatDate(item.memory_date)}</div>
        <div class="memory-author">${escapeHtml(loveT("Joylagan:"))} <strong>${escapeHtml(item.authorName || "Foydalanuvchi")}</strong></div>
        <h3>${escapeHtml(item.title)}</h3>
        <div class="memory-caption-wrap">
          <p>${escapeHtml(item.caption || "")}</p>
          ${item.caption && item.caption.length>110 ? '<button class="read-more" type="button">To‘liq o‘qish ↗</button>' : ""}
        </div>
        <div class="comments">
          <div class="comments-title">IZOHLAR · ${comments.length}</div>
          ${comments.map(comment=>`<div class="comment"><b>${escapeHtml(comment.author_name || "Noma'lum")}:</b> ${escapeHtml(comment.body)}</div>`).join("")}
          <form class="comment-form" data-memory="${item.id}">
            <span class="comment-author-note">${escapeHtml(currentProfile?.display_name || "Foydalanuvchi")}</span>
            <input name="body" maxlength="500" placeholder="Mehrli izoh..." required>
            <button type="submit" aria-label="Izoh yuborish">↗</button>
          </form>
        </div>
      </div>
    </article>`;
  }).join("");
  applyLoveLanguage();
  grid.querySelectorAll(".comment-form").forEach(form=>form.addEventListener("submit",submitComment));
  grid.querySelectorAll(".read-more").forEach(button=>button.addEventListener("click",()=>{
    const card = button.closest(".memory-card");
    openLightbox(card.dataset.memoryId);
  }));
}
async function submitComment(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const body = String(new FormData(form).get("body")||"").trim();
  const authorName = currentProfile?.display_name || "Foydalanuvchi";
  if (!body || !currentCouple) return;
  const button = form.querySelector("button");
  setBusy(button,true,"…");
  try {
    const {error} = await supabaseClient.from("comments").insert({
      memory_id:form.dataset.memory,user_id:currentUser.id,body
    });
    if (error) throw error;
    await loadMemories();
    toast(`${authorName} nomidan izoh saqlandi ♡`);
  } catch(error) {
    console.error("Comment:",error); toast(error.message);
  } finally { setBusy(button,false); }
}

function getSortedMemories() {
  const sort=$("sortSelect").value;
  return [...memories].sort((a,b)=>sort==="newest"
    ? new Date(b.memory_date)-new Date(a.memory_date)
    : new Date(a.memory_date)-new Date(b.memory_date));
}
function openLightbox(id) {
  lightboxList=getSortedMemories();
  lightboxIndex=lightboxList.findIndex(item=>String(item.id)===String(id));
  if(lightboxIndex<0)return;
  renderLightbox();
  $("lightbox").classList.add("open");
  $("lightbox").setAttribute("aria-hidden","false");
  document.body.classList.add("lightbox-open");
}
function renderLightbox() {
  const item=lightboxList[lightboxIndex]; if(!item)return;
  let media='<div class="file-placeholder">♡</div>';
  if(item.mediaUrl && item.file_type.startsWith("image/"))media=`<img src="${item.mediaUrl}" alt="${escapeHtml(item.title)}">`;
  else if(item.mediaUrl && item.file_type.startsWith("video/"))media=`<video src="${item.mediaUrl}" controls autoplay playsinline></video>`;
  else if(item.mediaUrl && item.file_type.startsWith("audio/"))media=`<audio src="${item.mediaUrl}" controls autoplay></audio>`;
  $("lightboxMedia").innerHTML=media;
  $("lightboxDate").textContent=formatDate(item.memory_date);
  $("lightboxTitle").textContent=item.title||"";
  $("lightboxText").textContent=item.caption||"";
  $("lightboxPosition").textContent=`${lightboxIndex+1} / ${lightboxList.length}`;
}
function closeLightbox() {
  $("lightbox").querySelector("video")?.pause();
  $("lightbox").querySelector("audio")?.pause();
  $("lightbox").classList.remove("open");
  $("lightbox").setAttribute("aria-hidden","true");
  $("lightboxMedia").innerHTML="";
  document.body.classList.remove("lightbox-open");
}
function moveLightbox(direction) {
  if(lightboxList.length<2)return;
  lightboxIndex=(lightboxIndex+direction+lightboxList.length)%lightboxList.length;
  renderLightbox();
}
$("memoryGrid").addEventListener("click",event=>{
  const img=event.target.closest(".media-wrap img");
  if(img)openLightbox(img.closest(".memory-card").dataset.memoryId);
});
$("lightboxClose").addEventListener("click",closeLightbox);
$("lightbox").addEventListener("click",event=>{if(event.target.matches("[data-lightbox-close]"))closeLightbox();});
$("lightboxPrev").addEventListener("click",()=>moveLightbox(-1));
$("lightboxNext").addEventListener("click",()=>moveLightbox(1));
document.addEventListener("keydown",event=>{
  if(!$("lightbox").classList.contains("open"))return;
  if(event.key==="Escape")closeLightbox();
  if(event.key==="ArrowRight")moveLightbox(1);
  if(event.key==="ArrowLeft")moveLightbox(-1);
});
$("sortSelect").addEventListener("change",renderMemories);

async function initializeApp() {
  $("coupleDate").valueAsDate=new Date();
  $("memoryDate").valueAsDate=new Date();
  if(inviteCode) $("inviteCode").value=inviteCode;
  try {
    const {data,error}=await supabaseClient.auth.getSession();
    if(error)throw error;
    currentUser=data.session?.user||null;
    if(currentUser) await afterLogin();
  } catch(error) {
    console.error("Init:",error); toast(error.message||"Ulanishda xatolik.");
  }
}
initializeApp();



// "Birga kino" — Supabase Realtime (broadcast + presence) orqali sinxron tomosha.
// Video oqimi uzatilmaydi: ikkalangiz bir xil faylni tanlaysiz, play/pauza/surish sinxronlanadi.
const movieMessages = {
  waiting: { uz: "Juftingizni kutyapmiz… Unga kodni yuboring.", en: "Waiting for your partner… Send them the code.", ru: "Ждём партнёра… Отправьте ему код." },
  connected: { uz: "Juftingiz xonada ♥ Endi bir xil film faylini tanlang.", en: "Your partner is in the room ♥ Now pick the same movie file.", ru: "Партнёр в комнате ♥ Теперь выберите тот же файл фильма." },
  invalid: { uz: "Iltimos, 6 belgili kodni to‘liq kiriting.", en: "Please enter the complete 6-character code.", ru: "Пожалуйста, полностью введите 6-значный код." },
  tapPlay: { uz: "Brauzer avtomatik ijroga ruxsat bermadi — play tugmasini bosing.", en: "The browser blocked autoplay — press play.", ru: "Браузер заблокировал автозапуск — нажмите «play»." },
  badUrl: { uz: "Havola https:// bilan boshlanishi kerak.", en: "The link must start with https://", ru: "Ссылка должна начинаться с https://" },
  copied: { uz: "Nusxalandi ✓", en: "Copied ✓", ru: "Скопировано ✓" }
};
function movieMessage(key) { return movieMessages[key]?.[loveLanguage] || movieMessages[key]?.uz || ""; }
function applyMovieLanguage() {
  const status = document.getElementById("movieStatus");
  if (status?.dataset.messageKey) status.textContent = movieMessage(status.dataset.messageKey);
}
(() => {
  const m = (id) => document.getElementById(id);
  if (!m("createMovieRoom")) return;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => alphabet[b % alphabet.length]).join("");
  // Kino alohida sahifada (movie.html) ochiladi: video + chat + tomosha jurnali.
  m("createMovieRoom").addEventListener("click", () => { location.href = `movie.html?room=${newCode()}`; });
  m("showJoinMovieRoom").addEventListener("click", () => { m("movieJoinCodePanel").classList.toggle("hidden"); m("movieJoinCode").focus(); });
  m("movieJoinCode").addEventListener("input", (e) => {
    e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    m("movieJoinMessage").textContent = "";
  });
  m("joinMovieRoom").addEventListener("click", () => {
    const c = m("movieJoinCode").value.trim();
    if (!/^[A-Z0-9]{6}$/.test(c)) { m("movieJoinMessage").textContent = movieMessage("invalid"); return; }
    location.href = `movie.html?room=${c}`;
  });
})();
