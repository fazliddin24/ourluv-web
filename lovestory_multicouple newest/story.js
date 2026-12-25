// Private couple story: milestones, letters, countdowns.
const STORY_TABLES = {
  milestones: "love_milestones",
  letters: "love_letters",
  dates: "love_special_dates"
};
let storyMilestones = [];
let storyLetters = [];
let storyDates = [];
let storyFallback = false;
let storyCountdownTimer = 0;
let editingMilestoneId = "";
let storyNavSpyBound = false;

function storyStoreKey() {
  return currentCouple ? `lovestory.story.v1:${currentCouple.id}` : "";
}
function readStoryFallback() {
  try { return JSON.parse(localStorage.getItem(storyStoreKey()) || "{}"); }
  catch { return {}; }
}
function writeStoryFallback(patch) {
  const next = { ...readStoryFallback(), ...patch };
  localStorage.setItem(storyStoreKey(), JSON.stringify(next));
}
function isMissingRelation(error) {
  const text = `${error?.code || ""} ${error?.message || ""} ${error?.details || ""}`;
  return /42P01|PGRST205|schema cache|does not exist|Could not find the table/i.test(text);
}
function storyUid() {
  return crypto.randomUUID();
}
function nextOccurrence(dateStr, yearly) {
  const [year, month, day] = String(dateStr).split("-").map(Number);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!yearly) return new Date(year, month - 1, day);
  let next = new Date(today.getFullYear(), month - 1, day);
  if (next < today) next = new Date(today.getFullYear() + 1, month - 1, day);
  return next;
}
function countdownParts(target) {
  const now = Date.now();
  const diff = Math.max(0, target.getTime() - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { diff, days, hours, minutes, seconds, today: diff < 86400000 && target.toDateString() === new Date().toDateString() };
}
async function signedStoryUrl(path) {
  if (!path) return "";
  const { data, error } = await supabaseClient.storage.from(BUCKET).createSignedUrl(path, 3600);
  if (error) return "";
  return data?.signedUrl || "";
}
async function uploadStoryPhoto(file) {
  if (!file) return "";
  if (file.size > 50 * 1024 * 1024) throw new Error(loveT("Fayl 50 MB dan katta."));
  if (!file.type.startsWith("image/")) throw new Error(loveT("Faqat rasm yuklash mumkin."));
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const path = `${currentUser.id}/${currentCouple.id}/story/${storyUid()}-${safeName}`;
  const { error } = await supabaseClient.storage.from(BUCKET).upload(path, file, { upsert: false, contentType: file.type });
  if (error) throw error;
  return path;
}

async function loadStoryTable(table, fallbackKey) {
  const { data, error } = await supabaseClient.from(table).select("*").eq("couple_id", currentCouple.id);
  if (error) {
    if (isMissingRelation(error)) {
      storyFallback = true;
      return readStoryFallback()[fallbackKey] || [];
    }
    throw error;
  }
  return data || [];
}
async function saveStoryRow(table, fallbackKey, row, id) {
  if (storyFallback) {
    const list = [...(readStoryFallback()[fallbackKey] || [])];
    if (id) {
      const index = list.findIndex(item => item.id === id);
      if (index >= 0) list[index] = { ...list[index], ...row, id };
    } else list.unshift({ ...row, id: storyUid(), created_at: new Date().toISOString() });
    writeStoryFallback({ [fallbackKey]: list });
    return list;
  }
  if (id) {
    const { error } = await supabaseClient.from(table).update(row).eq("id", id).eq("couple_id", currentCouple.id);
    if (error) throw error;
  } else {
    const { error } = await supabaseClient.from(table).insert(row);
    if (error) {
      if (isMissingRelation(error)) {
        storyFallback = true;
        return saveStoryRow(table, fallbackKey, row, id);
      }
      throw error;
    }
  }
  return loadStoryTable(table, fallbackKey);
}
async function deleteStoryRow(table, fallbackKey, id) {
  if (storyFallback) {
    const list = (readStoryFallback()[fallbackKey] || []).filter(item => item.id !== id);
    writeStoryFallback({ [fallbackKey]: list });
    return list;
  }
  const { error } = await supabaseClient.from(table).delete().eq("id", id).eq("couple_id", currentCouple.id);
  if (error) throw error;
  return loadStoryTable(table, fallbackKey);
}

async function loadStoryFeatures() {
  if (!currentCouple || !currentUser) return;
  storyFallback = false;
  try {
    const [milestones, letters, dates] = await Promise.all([
      loadStoryTable(STORY_TABLES.milestones, "milestones"),
      loadStoryTable(STORY_TABLES.letters, "letters"),
      loadStoryTable(STORY_TABLES.dates, "dates")
    ]);
    storyMilestones = milestones;
    storyLetters = letters;
    storyDates = dates;
    for (const item of storyMilestones) {
      if (item.photo_path && !item.photoUrl) item.photoUrl = await signedStoryUrl(item.photo_path);
    }
    renderStoryFeatures();
  } catch (error) {
    console.warn("Story features:", error);
    storyFallback = true;
    const saved = readStoryFallback();
    storyMilestones = saved.milestones || [];
    storyLetters = saved.letters || [];
    storyDates = saved.dates || [];
    renderStoryFeatures();
  }
}
function clearStoryFeatures() {
  storyMilestones = [];
  storyLetters = [];
  storyDates = [];
  storyFallback = false;
  editingMilestoneId = "";
  if (storyCountdownTimer) clearInterval(storyCountdownTimer);
}

function renderStoryFeatures() {
  renderTimeline();
  renderLetters();
  renderCountdowns();
  applyLoveLanguage();
  syncStickyOffsets();
  syncStoryNav();
}

function renderTimeline() {
  const host = $("timelineList");
  if (!host) return;
  const list = [...storyMilestones].sort((a, b) => new Date(a.milestone_date) - new Date(b.milestone_date));
  if (!list.length) {
    host.innerHTML = `<div class="empty-state">Hali muhim sanalar yo‘q. Birinchi kuningizni qo‘shing. ♡</div>`;
    return;
  }
  host.innerHTML = list.map(item => `
    <article class="timeline-item" data-id="${escapeHtml(item.id)}">
      <div class="timeline-dot" aria-hidden="true">♥</div>
      <div class="timeline-card">
        <div class="memory-date">${formatDate(item.milestone_date)}</div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.story || "")}</p>
        ${item.photoUrl ? `<button class="timeline-photo" type="button" data-photo-src="${escapeHtml(item.photoUrl)}" data-photo-title="${escapeHtml(item.title)}" data-photo-caption="${escapeHtml(item.story || "")}" data-photo-date="${escapeHtml(item.milestone_date)}"><img src="${escapeHtml(item.photoUrl)}" alt="${escapeHtml(item.title)}"></button>` : ""}
        <div class="story-actions">
          <button class="soft-btn" type="button" data-edit-milestone="${escapeHtml(item.id)}">Tahrirlash</button>
          <button class="outline-btn" type="button" data-delete-milestone="${escapeHtml(item.id)}">O‘chirish</button>
        </div>
      </div>
    </article>`).join("");
}

function openStoryPhoto(photo) {
  $("lightboxMedia").innerHTML = `<img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.title)}">`;
  $("lightboxDate").textContent = formatDate(photo.date);
  $("lightboxTitle").textContent = photo.title || "";
  $("lightboxText").textContent = photo.caption || "";
  $("lightboxPosition").textContent = "";
  $("lightbox").classList.add("open");
  $("lightbox").setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
  $("lightbox").dataset.mode = "story-photo";
}
function setStoryNavActive(id) {
  const nav = $("storyNav");
  if (!nav) return;
  nav.querySelectorAll("[data-story-jump]").forEach(btn => {
    const active = btn.dataset.storyJump === id;
    btn.classList.toggle("active", active);
    if (active) btn.setAttribute("aria-current", "true");
    else btn.removeAttribute("aria-current");
  });
}
function syncStoryNav() {
  const nav = $("storyNav");
  if (!nav || $("couplePanel")?.classList.contains("hidden")) return;
  const ids = [...nav.querySelectorAll("[data-story-jump]")].map(btn => btn.dataset.storyJump);
  const marker = Math.max((nav.getBoundingClientRect().bottom || 160) + 72, window.innerHeight * 0.28);
  let current = ids[0];
  for (const id of ids) {
    const section = document.getElementById(id);
    if (section && section.getBoundingClientRect().top <= marker) current = id;
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8) {
    current = ids[ids.length - 1];
  }
  setStoryNavActive(current);
}
function syncStickyOffsets() {
  const topbar = document.querySelector(".topbar");
  const nav = $("storyNav");
  if (topbar) document.documentElement.style.setProperty("--topbar-h", `${Math.round(topbar.getBoundingClientRect().height)}px`);
  if (nav) document.documentElement.style.setProperty("--story-nav-h", `${Math.round(nav.getBoundingClientRect().height)}px`);
  syncStoryNavDock();
}
function syncStoryNavDock() {
  const nav = $("storyNav");
  const topbar = document.querySelector(".topbar");
  if (!nav || !topbar || $("couplePanel")?.classList.contains("hidden")) {
    nav?.classList.remove("is-docked");
    return;
  }
  const docked = nav.getBoundingClientRect().top <= topbar.getBoundingClientRect().bottom + 1;
  nav.classList.toggle("is-docked", docked);
  if (docked) {
    const parentLeft = nav.parentElement.getBoundingClientRect().left;
    nav.style.width = `${document.documentElement.clientWidth}px`;
    nav.style.marginLeft = `${Math.round(-parentLeft)}px`;
    nav.style.marginRight = "0px";
  } else {
    nav.style.width = "";
    nav.style.marginLeft = "";
    nav.style.marginRight = "";
  }
  if (nav.scrollWidth <= nav.clientWidth + 1) nav.scrollLeft = 0;
}
function bindStoryNavSpy() {
  if (storyNavSpyBound) return;
  storyNavSpyBound = true;
  syncStickyOffsets();
  window.addEventListener("scroll", () => { syncStoryNavDock(); syncStoryNav(); }, { passive: true });
  window.addEventListener("resize", () => { syncStickyOffsets(); syncStoryNav(); });
  $("storyNav")?.addEventListener("scroll", () => {
    const nav = $("storyNav");
    if (nav && nav.scrollWidth <= nav.clientWidth + 1) nav.scrollLeft = 0;
  }, { passive: true });
}

function renderLetters() {
  const host = $("letterList");
  if (!host) return;
  const list = [...storyLetters].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  if (!list.length) {
    host.innerHTML = `<div class="empty-state">Hali maktub yo‘q. Birinchi shirin so‘zni yozing. ♡</div>`;
    return;
  }
  host.innerHTML = list.map(item => {
    const mine = item.author_id === currentUser?.id;
    const author = item.author_name || coupleNames[mine ? 0 : 1] || "Foydalanuvchi";
    return `<article class="letter-card ${mine ? "mine" : ""}">
      <div class="letter-meta"><span>Kimdan: ${escapeHtml(author)}</span><time>${new Date(item.created_at).toLocaleString(loveLocale())}</time></div>
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.body)}</p>
      ${mine ? `<button class="outline-btn" type="button" data-delete-letter="${escapeHtml(item.id)}">O‘chirish</button>` : ""}
    </article>`;
  }).join("");
}

function builtInCountdown() {
  if (!currentCouple?.start_date) return [];
  return [{
    id: "anniversary",
    title: "Bizning yubiley",
    event_date: currentCouple.start_date,
    kind: "anniversary",
    yearly: true,
    builtin: true
  }];
}
function renderCountdowns() {
  const host = $("countdownList");
  if (!host) return;
  const items = [...builtInCountdown(), ...storyDates].map(item => {
    const yearly = item.yearly !== false && item.kind !== "once";
    const target = nextOccurrence(item.event_date, item.yearly ?? yearly);
    return { ...item, target, parts: countdownParts(target) };
  }).sort((a, b) => a.target - b.target);
  if (!items.length) {
    host.innerHTML = `<div class="empty-state">Hali maxsus sanalar yo‘q. Yaqin kunni qo‘shing. ♡</div>`;
    return;
  }
  host.innerHTML = items.map(item => {
    const kindLabel = item.kind === "birthday" ? "Tug‘ilgan kun" : item.kind === "anniversary" ? "Yubiley" : "Maxsus sana";
    const parts = item.parts;
    const clock = parts.today || parts.diff === 0
      ? `<strong class="countdown-today">Bugun!</strong>`
      : `<div class="countdown-clock">
          <span><b>${parts.days}</b>kun</span>
          <span><b>${String(parts.hours).padStart(2, "0")}</b>soat</span>
          <span><b>${String(parts.minutes).padStart(2, "0")}</b>daq</span>
          <span><b>${String(parts.seconds).padStart(2, "0")}</b>son</span>
        </div>`;
    return `<article class="countdown-card">
      <div class="section-tag">${kindLabel}</div>
      <h3>${escapeHtml(item.title)}</h3>
      <p class="muted">${formatDate(item.event_date)}</p>
      ${clock}
      ${item.builtin ? "" : `<button class="outline-btn" type="button" data-delete-date="${escapeHtml(item.id)}">O‘chirish</button>`}
    </article>`;
  }).join("");
  applyLoveLanguage();
  if (storyCountdownTimer) clearInterval(storyCountdownTimer);
  storyCountdownTimer = setInterval(() => {
    if (!$("countdownList") || $("couplePanel")?.classList.contains("hidden")) return;
    renderCountdowns();
  }, 1000);
}

function fillMilestoneForm(item) {
  $("milestoneTitle").value = item?.title || "";
  $("milestoneDate").value = item?.milestone_date || "";
  $("milestoneStory").value = item?.story || "";
  $("milestonePhoto").value = "";
  editingMilestoneId = item?.id || "";
  $("milestoneSubmit").textContent = item ? "Saqlash" : "Muhim sanani saqlash ♥";
  $("milestoneSubmit").__loveOriginal = undefined;
  $("milestoneCancel").classList.toggle("hidden", !item);
}

function bindStoryUi() {
  if (!$("storyNav")) return;
  $("storyNav").addEventListener("click", event => {
    const link = event.target.closest("[data-story-jump]");
    if (!link) return;
    setStoryNavActive(link.dataset.storyJump);
    document.getElementById(link.dataset.storyJump)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  bindStoryNavSpy();
  $("milestoneForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!currentCouple) return;
    const title = $("milestoneTitle").value.trim();
    const date = $("milestoneDate").value;
    if (!title || !date) return showMessage("milestoneMessage", loveT("Sarlavha va sanani kiriting."));
    const button = $("milestoneSubmit");
    setBusy(button, true, loveT("Yuklanmoqda..."));
    try {
      const file = $("milestonePhoto").files[0];
      const photo_path = file ? await uploadStoryPhoto(file) : (storyMilestones.find(item => item.id === editingMilestoneId)?.photo_path || "");
      const row = {
        couple_id: currentCouple.id,
        created_by: currentUser.id,
        title,
        story: $("milestoneStory").value.trim(),
        milestone_date: date,
        photo_path
      };
      storyMilestones = await saveStoryRow(STORY_TABLES.milestones, "milestones", row, editingMilestoneId);
      if (photo_path) {
        const saved = storyMilestones.find(item => item.title === title && item.milestone_date === date);
        if (saved) saved.photoUrl = await signedStoryUrl(photo_path);
      }
      const wasEdit = Boolean(editingMilestoneId);
      fillMilestoneForm(null);
      toast(loveT(wasEdit ? "Muhim sana yangilandi ♡" : "Muhim sana saqlandi ♥"));
      renderStoryFeatures();
    } catch (error) {
      showMessage("milestoneMessage", error.message);
    } finally {
      setBusy(button, false);
    }
  });
  $("milestoneCancel")?.addEventListener("click", () => fillMilestoneForm(null));
  $("timelineList")?.addEventListener("click", async event => {
    const editId = event.target.closest("[data-edit-milestone]")?.dataset.editMilestone;
    const deleteId = event.target.closest("[data-delete-milestone]")?.dataset.deleteMilestone;
    const photo = event.target.closest("[data-photo-src]");
    if (photo) {
      openStoryPhoto({
        src: photo.dataset.photoSrc,
        title: photo.dataset.photoTitle,
        caption: photo.dataset.photoCaption,
        date: photo.dataset.photoDate
      });
    }
    if (editId) fillMilestoneForm(storyMilestones.find(item => item.id === editId));
    if (deleteId) {
      try {
        storyMilestones = await deleteStoryRow(STORY_TABLES.milestones, "milestones", deleteId);
        toast(loveT("Muhim sana o‘chirildi."));
        renderStoryFeatures();
      } catch (error) { toast(error.message); }
    }
  });
  $("letterForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!currentCouple) return;
    const title = $("letterTitle").value.trim();
    const body = $("letterBody").value.trim();
    if (!title || !body) return;
    const button = $("letterSubmit");
    setBusy(button, true, loveT("Yuklanmoqda..."));
    try {
      storyLetters = await saveStoryRow(STORY_TABLES.letters, "letters", {
        couple_id: currentCouple.id,
        author_id: currentUser.id,
        author_name: currentProfile?.display_name || loveT("Foydalanuvchi"),
        title,
        body
      });
      $("letterForm").reset();
      toast(loveT("Maktub saqlandi ♥"));
      renderStoryFeatures();
    } catch (error) {
      showMessage("letterMessage", error.message);
    } finally {
      setBusy(button, false);
    }
  });
  $("letterList")?.addEventListener("click", async event => {
    const id = event.target.closest("[data-delete-letter]")?.dataset.deleteLetter;
    if (!id) return;
    try {
      storyLetters = await deleteStoryRow(STORY_TABLES.letters, "letters", id);
      toast(loveT("Maktub o‘chirildi."));
      renderStoryFeatures();
    } catch (error) { toast(error.message); }
  });
  $("dateForm")?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!currentCouple) return;
    const title = $("dateTitle").value.trim();
    const eventDate = $("dateValue").value;
    if (!title || !eventDate) return;
    try {
      storyDates = await saveStoryRow(STORY_TABLES.dates, "dates", {
        couple_id: currentCouple.id,
        created_by: currentUser.id,
        title,
        event_date: eventDate,
        kind: $("dateKind").value,
        yearly: $("dateRepeat").value === "yearly"
      });
      $("dateForm").reset();
      $("dateValue").valueAsDate = new Date();
      toast(loveT("Sana saqlandi ♥"));
      renderStoryFeatures();
    } catch (error) {
      showMessage("dateMessage", error.message);
    }
  });
  $("countdownList")?.addEventListener("click", async event => {
    const id = event.target.closest("[data-delete-date]")?.dataset.deleteDate;
    if (!id) return;
    try {
      storyDates = await deleteStoryRow(STORY_TABLES.dates, "dates", id);
      toast(loveT("Sana o‘chirildi."));
      renderStoryFeatures();
    } catch (error) { toast(error.message); }
  });
  $("lightboxClose")?.addEventListener("click", () => { $("lightbox").dataset.mode = ""; });
}

bindStoryUi();
if ($("milestoneDate")) $("milestoneDate").valueAsDate = new Date();
if ($("dateValue")) $("dateValue").valueAsDate = new Date();
