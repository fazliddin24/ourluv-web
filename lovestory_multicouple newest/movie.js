// LoveStory — Birga kino xonasi: sinxron video + chat + tomosha jurnali (Supabase Realtime).
const SUPABASE_URL = "https://gvfkanxylngfncnrprqa.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_l8cTyjzleMVcPdG8D61oZQ_b0vjK2PI";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = (id) => document.getElementById(id);
const code = (new URLSearchParams(location.search).get("room") || "").toUpperCase();
const video = $("player");
const tabId = crypto.randomUUID(); // har bir tab/qurilma alohida ishtirokchi (bir akkaunt ikki tabda ham ishlaydi)
const ICE = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
let me = null, myName = "Foydalanuvchi", channel = null, applying = false, lastStable = 0;
let isSender = false, viewerMode = false, capStream = null, pc = null, peerId = null, pendingIce = [];

const fmt = (s) => {
  s = Math.max(0, Math.floor(s || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return (h ? `${h}:${String(m).padStart(2, "0")}` : `${m}`) + `:${String(r).padStart(2, "0")}`;
};
const clock = () => new Date().toLocaleTimeString(typeof loveLocale === "function" ? loveLocale() : "uz-UZ", { hour: "2-digit", minute: "2-digit" });
const validUrl = (u) => /^https?:\/\/\S+$/i.test(u);
function toast(text) { const el = $("toast"); el.textContent = typeof loveT === "function" ? loveT(text) : text; el.classList.add("show"); setTimeout(() => el.classList.remove("show"), 2500); }
function fail(html) { $("roomError").innerHTML = html; $("roomError").classList.remove("hidden"); if (typeof applyLoveLanguage === "function") applyLoveLanguage(); }
function movieT(uz) { return typeof loveT === "function" ? loveT(uz) : uz; }
function applyMovieLanguage() {
  if (typeof applyLoveLanguage === "function") applyLoveLanguage();
}
window.addEventListener("lovestory:language", () => applyMovieLanguage());

function addLog(text) {
  const li = document.createElement("li");
  const t = document.createElement("time"); t.textContent = clock();
  li.append(t, document.createTextNode(text));
  const list = $("eventLog"); list.appendChild(li); list.scrollTop = list.scrollHeight;
}
function addChat(name, text, mine) {
  const d = document.createElement("div"); d.className = "msg" + (mine ? " mine" : "");
  const b = document.createElement("b"); b.textContent = name;
  const p = document.createElement("span"); p.textContent = text;
  const s = document.createElement("small"); s.textContent = clock();
  d.append(b, p, s);
  const list = $("chatList"); list.appendChild(d); list.scrollTop = list.scrollHeight;
}
function describe({ name, action, time, prev }) {
  if (loveLanguage === "en") {
    if (action === "play") return `${name} continued at ${fmt(time)} ▶`;
    if (action === "pause") return `${name} paused at ${fmt(time)} ⏸`;
    if (action === "source") return `${name} chose a video 🎞`;
    const delta = time - prev, abs = fmt(Math.abs(delta));
    return `${name} seeked from ${fmt(prev)} to ${fmt(time)} (${abs} ${delta >= 0 ? "forward" : "back"})`;
  }
  if (loveLanguage === "ru") {
    if (action === "play") return `${name} продолжил(а) с ${fmt(time)} ▶`;
    if (action === "pause") return `${name} поставил(а) на паузу на ${fmt(time)} ⏸`;
    if (action === "source") return `${name} выбрал(а) видео 🎞`;
    const delta = time - prev, abs = fmt(Math.abs(delta));
    return `${name} перемотал(а) с ${fmt(prev)} на ${fmt(time)} (${abs} ${delta >= 0 ? "вперёд" : "назад"})`;
  }
  if (action === "play") return `${name} ${fmt(time)} da davom ettirdi ▶`;
  if (action === "pause") return `${name} ${fmt(time)} da to‘xtatdi ⏸`;
  if (action === "source") return `${name} video tanladi 🎞`;
  const delta = time - prev, abs = fmt(Math.abs(delta));
  return `${name} videoni ${fmt(prev)} dan ${fmt(time)} ga surdi (${abs} ${delta >= 0 ? "oldinga" : "orqaga"})`;
}
function broadcast(event, payload) { channel?.send({ type: "broadcast", event, payload }); }

// Mahalliy harakat: ham yuboriladi, ham jurnalga yoziladi.
function localAction(action, extra = {}) {
  if (applying || viewerMode) return;
  const payload = { name: myName, from: tabId, action, time: video.currentTime, prev: lastStable, ...extra };
  broadcast("ctl", payload);
  addLog(describe(payload));
  showState(payload);
}
video.addEventListener("timeupdate", () => { if (!video.seeking) lastStable = video.currentTime; });
video.addEventListener("play", () => localAction("play"));
video.addEventListener("pause", () => { if (!video.seeking) localAction("pause"); });
video.addEventListener("seeked", () => { localAction("seek"); lastStable = video.currentTime; });

function showState(p) {
  const el = $("nowState"); if (!el) return;
  if (p.action === "play") el.textContent = loveLanguage === "en" ? `▶ ${p.name}: continuing from ${fmt(p.time)}` : loveLanguage === "ru" ? `▶ ${p.name}: продолжается с ${fmt(p.time)}` : `▶ ${p.name}: ${fmt(p.time)} dan davom etmoqda`;
  else if (p.action === "pause") el.textContent = loveLanguage === "en" ? `⏸ ${p.name}: paused at ${fmt(p.time)}` : loveLanguage === "ru" ? `⏸ ${p.name}: пауза на ${fmt(p.time)}` : `⏸ ${p.name}: ${fmt(p.time)} da to‘xtatdi`;
  else if (p.action === "seek") el.textContent = loveLanguage === "en" ? `⏩ ${p.name}: seeked to ${fmt(p.time)}` : loveLanguage === "ru" ? `⏩ ${p.name}: перемотка на ${fmt(p.time)}` : `⏩ ${p.name}: ${fmt(p.time)} ga surdi`;
}
function applyRemote(p) {
  if (p.action === "streamStart") {
    // Juftingiz film translyatsiyasini boshladi: biz tomoshabinmiz.
    isSender = false; viewerMode = true; video.removeAttribute("src"); video.load();
    addLog(loveLanguage === "en" ? `${p.name} shared the film 🎞` : loveLanguage === "ru" ? `${p.name} поделился(ась) фильмом 🎞` : `${p.name} filmni ulashdi 🎞`);
    rtcSend("ready", null, p.from);
    return;
  }
  addLog(describe(p));
  showState(p);
  if (viewerMode) {
    // Film egasi nima qilsa, tomoshabinda ham shu: to'xtatsa to'xtaydi, boshlasa boshlanadi.
    if (p.action === "pause") video.pause();
    if (p.action === "play") video.play().catch(() => toast("Davom ettirish uchun play bosing."));
    return;
  }
  if (p.action === "source") {
    if (validUrl(p.url || "")) { viewerMode = false; isSender = false; closePc(); video.srcObject = null; video.src = p.url; }
    return;
  }
  if (!video.src) return;
  applying = true;
  if (Math.abs(video.currentTime - p.time) > 0.8) video.currentTime = p.time;
  lastStable = p.time;
  if (p.action === "play") video.play().catch(() => toast("Brauzer avtomatik ijroga ruxsat bermadi — play bosing."));
  if (p.action === "pause") video.pause();
  setTimeout(() => { applying = false; }, 700);
}

// ---- WebRTC: film egasining brauzeridan juftiga to'g'ridan-to'g'ri uzatiladi ----
function rtcSend(type, data, to) { broadcast("rtc", { type, data, to, from: tabId }); }
function closePc() { pc?.close(); pc = null; peerId = null; pendingIce = []; }
function makePc(remoteId) {
  closePc(); peerId = remoteId; pc = new RTCPeerConnection(ICE);
  pc.onicecandidate = (e) => { if (e.candidate) rtcSend("ice", e.candidate.toJSON(), remoteId); };
  pc.ontrack = (e) => {
    video.srcObject = e.streams[0];
    video.muted = true; // ovozsiz avtomatik ijroga brauzer ruxsat beradi
    video.play().catch(() => toast("Film tayyor — play tugmasini bosing."));
    toast("Ovozni yoqish uchun videodagi ovoz tugmasini bosing 🔊");
  };
  return pc;
}
async function flushIce() { for (const c of pendingIce) { try { await pc.addIceCandidate(c); } catch {} } pendingIce = []; }
async function onRtc(m) {
  if (m.to && m.to !== tabId) return;
  try {
    if (m.type === "ready" && isSender && capStream) {
      const p = makePc(m.from);
      capStream.getTracks().forEach((t) => p.addTrack(t, capStream));
      await p.setLocalDescription(await p.createOffer());
      rtcSend("offer", p.localDescription.toJSON(), m.from);
    } else if (m.type === "offer" && viewerMode) {
      const p = makePc(m.from);
      await p.setRemoteDescription(m.data); await flushIce();
      await p.setLocalDescription(await p.createAnswer());
      rtcSend("answer", p.localDescription.toJSON(), m.from);
    } else if (m.type === "answer" && pc && m.from === peerId) {
      await pc.setRemoteDescription(m.data); await flushIce();
    } else if (m.type === "ice" && pc && m.from === peerId) {
      if (pc.remoteDescription) await pc.addIceCandidate(m.data); else pendingIce.push(m.data);
    }
  } catch (err) { console.warn("RTC:", err); }
}
function announceStream() { broadcast("ctl", { name: myName, from: tabId, action: "streamStart" }); }

async function init() {
  if (!/^[A-Z0-9]{6}$/.test(code)) return fail('Xona kodi noto‘g‘ri. <a href="index.html">Orqaga qaytish</a>');
  const { data: { session } } = await db.auth.getSession();
  if (!session) return fail('Avval tizimga kiring. <a href="index.html#auth">Kirish</a>');
  me = session.user;
  const { data: prof } = await db.from("love_profiles").select("display_name").eq("user_id", me.id).maybeSingle();
  myName = prof?.display_name || me.user_metadata?.display_name || movieT("Foydalanuvchi");
  $("roomCode").textContent = code;
  $("roomApp").classList.remove("hidden");

  channel = db.channel(`movie:${code}`, { config: { presence: { key: tabId } } });
  channel
    .on("broadcast", { event: "ctl" }, ({ payload }) => applyRemote(payload))
    .on("broadcast", { event: "rtc" }, ({ payload }) => onRtc(payload))
    .on("broadcast", { event: "chat" }, ({ payload }) => { addChat(payload.name, payload.text, false); showFullscreenMessage(payload.name, payload.text); })
        .on("presence", { event: "sync" }, () => {
      const n = Object.keys(channel.presenceState()).length;
      $("presence").textContent = n > 1 ? "Juftingiz xonada ♥" : "Juftingizni kutyapmiz…";
      applyMovieLanguage();
      $("presence").classList.toggle("on", n > 1);
    })
    .on("presence", { event: "join" }, ({ key, newPresences }) => {
      if (key === tabId) return;
      addLog(loveLanguage === "en" ? `${newPresences?.[0]?.name || movieT("Juftingiz")} joined the room ♥` : loveLanguage === "ru" ? `${newPresences?.[0]?.name || movieT("Juftingiz")} вошёл(ла) в комнату ♥` : `${newPresences?.[0]?.name || "Juftingiz"} xonaga kirdi ♥`);
      if (isSender && capStream) announceStream();
      else if (!viewerMode && video.src && !video.src.startsWith("blob:")) broadcast("ctl", { name: myName, from: tabId, action: "source", url: video.src });
    })
    .on("presence", { event: "leave" }, ({ key, leftPresences }) => {
      if (key !== tabId) addLog(loveLanguage === "en" ? `${leftPresences?.[0]?.name || movieT("Juftingiz")} left the room` : loveLanguage === "ru" ? `${leftPresences?.[0]?.name || movieT("Juftingiz")} вышел(ла) из комнаты` : `${leftPresences?.[0]?.name || "Juftingiz"} xonadan chiqdi`);
    })
    .subscribe(async (status) => { if (status === "SUBSCRIBED") await channel.track({ name: myName }); });
  addLog("Xonaga kirdingiz");
  applyMovieLanguage();
}

$("chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("chatInput").value.trim();
  if (!text) return;
  broadcast("chat", { name: myName, text });
  addChat(myName, text, true);
  $("chatInput").value = "";
});
$("pickFile").addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (!f) return;
  closePc(); viewerMode = false; isSender = true; capStream = null;
  video.srcObject = null; video.src = URL.createObjectURL(f);
  addLog(loveLanguage === "en" ? `You chose the film: ${f.name}` : loveLanguage === "ru" ? `Вы выбрали фильм: ${f.name}` : `Siz filmni tanladingiz: ${f.name}`);
  video.addEventListener("loadedmetadata", () => {
    const cap = video.captureStream || video.mozCaptureStream;
    if (!cap) return toast("Bu brauzer film uzatishni qo‘llamaydi. Chrome yoki Edge ishlating.");
    capStream = cap.call(video);
    announceStream();
  }, { once: true });
});
$("loadUrl").addEventListener("click", () => {
  const url = $("videoUrl").value.trim();
  if (!validUrl(url)) return toast("Havola https:// bilan boshlanishi kerak.");
  closePc(); viewerMode = false; isSender = false; video.srcObject = null; video.src = url;
  broadcast("ctl", { name: myName, from: tabId, action: "source", url });
  addLog("Siz video havolasini yukladingiz");
  applyMovieLanguage();
});
$("copyCode").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(code); toast("Kod nusxalandi ✓"); } catch { toast(code); }
});
window.addEventListener("beforeunload", () => { channel && db.removeChannel(channel); });
init().catch((e) => { console.error(e); fail("Xonani ochishda xatolik: " + (e.message || "")); });
video.addEventListener("loadstart", () => { video.hidden = true; $("playerEmpty").hidden = false; $("nowState").textContent = "Film yuklanmoqda..."; applyMovieLanguage(); });
video.addEventListener("emptied", () => { video.hidden = true; $("playerEmpty").hidden = false; });
video.addEventListener("loadedmetadata", () => { video.hidden = false; $("playerEmpty").hidden = true; $("nowState").textContent = "Film tayyor — ijro etish uchun play bosing."; applyMovieLanguage(); });
video.addEventListener("error", () => { if (!video.getAttribute("src")) return; video.hidden = true; $("playerEmpty").hidden = false; $("nowState").textContent = "Video ochilmadi. To'g'ridan-to'g'ri MP4 havolasi yoki faylni sinab ko'ring."; applyMovieLanguage(); });

const playerStage = $("playerStage"), fullscreenToggle = $("fullscreenToggle"), fullscreenMessages = $("fullscreenMessages");
function stageIsFullscreen() { return document.fullscreenElement === playerStage || playerStage.classList.contains("expanded"); }
function syncFullscreenUI() { const active = stageIsFullscreen(); fullscreenToggle.textContent = active ? "⤢ Chiqish" : "⛶ Katta ekran"; fullscreenToggle.setAttribute("aria-label", active ? "Katta ekrandan chiqish" : "Katta ekran"); fullscreenToggle.setAttribute("aria-pressed", String(active)); document.body.classList.toggle("movie-expanded", playerStage.classList.contains("expanded")); if (!active) fullscreenMessages.replaceChildren(); applyMovieLanguage(); }
fullscreenToggle.addEventListener("click", async () => { if (document.fullscreenElement === playerStage) { await document.exitFullscreen(); return; } if (playerStage.classList.contains("expanded")) { playerStage.classList.remove("expanded"); syncFullscreenUI(); return; } if (playerStage.requestFullscreen) { try { await playerStage.requestFullscreen(); return; } catch (_) {} } playerStage.classList.add("expanded"); syncFullscreenUI(); });
document.addEventListener("fullscreenchange", syncFullscreenUI);
document.addEventListener("keydown", e => { if (e.key === "Escape" && playerStage.classList.contains("expanded")) { playerStage.classList.remove("expanded"); syncFullscreenUI(); } });
function showFullscreenMessage(name, text) { if (!stageIsFullscreen()) return; const item = document.createElement("div"), author = document.createElement("strong"), body = document.createElement("span"); item.className = "fullscreen-message"; author.textContent = name || "Juftingiz"; body.textContent = text; item.append(author, body); fullscreenMessages.append(item); while (fullscreenMessages.children.length > 3) fullscreenMessages.firstElementChild.remove(); setTimeout(() => item.remove(), 4000); }
