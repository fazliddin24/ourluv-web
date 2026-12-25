const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { SITE } = require("./paths");

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const html = fs.readFileSync(path.join(SITE, "index.html"), "utf8");
assert(html.includes('id="languageEntry"') && html.includes('data-entry-language="uz"') && html.includes('data-entry-language="ru"') && html.includes('data-entry-language="en"'), "Language entry dialog missing");
assert(!html.includes("gallerySection") && !html.includes("Foto galereya va xotiralar"), "Gallery section should be removed");
assert(!html.includes("timelineSection") && !html.includes("Hikoyamiz va muhim sanalar"), "Timeline section should be removed");
assert(html.includes("data-theme-toggle"), "Theme toggle missing");
assert(html.includes("Sevgi maktublari va eslatmalar"), "Letters section missing");
assert(html.includes("Muhim sanalarga teskari sanoq"), "Countdown section missing");
assert(html.includes("Yopiq — faqat ikkimiz uchun"), "Private couple label missing");
assert(html.includes("manifest.webmanifest"), "Manifest link missing");
assert(html.includes("Birga kino") && html.includes("Bizning xotiralar"), "Existing sections missing");

const movie = fs.readFileSync(path.join(SITE, "movie.html"), "utf8");
assert(movie.includes("Birga kino"), "Movie page missing");

const sql = fs.readFileSync(path.join(SITE, "love_story_features_migration.sql"), "utf8");
assert(sql.includes("love_milestones") && sql.includes("love_letters") && sql.includes("love_special_dates"), "Story tables missing");
assert(sql.includes("is_love_couple_member"), "RLS helper missing");
assert(sql.includes("enable row level security"), "RLS enable missing");

const manifest = JSON.parse(fs.readFileSync(path.join(SITE, "manifest.webmanifest"), "utf8"));
assert(manifest.display === "standalone", "PWA display must be standalone");
assert(manifest.icons.some(icon => icon.sizes === "192x192"), "192 icon missing");
assert(manifest.icons.some(icon => icon.sizes === "512x512"), "512 icon missing");

const sw = fs.readFileSync(path.join(SITE, "sw.js"), "utf8");
assert(sw.includes("lovestory-shell-v6") && sw.includes("index.html"), "Service worker shell missing");
const themeCss = fs.readFileSync(path.join(SITE, "theme.css"), "utf8");
assert(themeCss.includes('url("tulips.jpg") center / cover no-repeat') && themeCss.includes("position: fixed"), "Full-page tulip background missing");
assert(!themeCss.includes('url("tulips.jpg") right center / auto 100%'), "Small stuck tulip strip should be removed");

const sandbox = {
  localStorage: { store: {}, getItem(k) { return this.store[k] || null; }, setItem(k, v) { this.store[k] = String(v); } },
  document: {
    documentElement: {},
    body: { dataset: { page: "home" } },
    getElementById() { return null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    createTreeWalker() { return { nextNode() { return false; }, currentNode: null }; }
  },
  window: { dispatchEvent() {}, addEventListener() {} },
  NodeFilter: { SHOW_TEXT: 4 },
  CustomEvent: function CustomEvent() {},
  console
};
sandbox.window.localStorage = sandbox.localStorage;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(SITE, "i18n.js"), "utf8"), sandbox);
assert(vm.runInContext('loveT("Kirish")', sandbox) === "Kirish", "Uzbek should remain default");
vm.runInContext('setLoveLanguage("en")', sandbox);
assert(vm.runInContext('loveT("Kirish")', sandbox) === "Log in", "English translation missing");
vm.runInContext('setLoveLanguage("ru")', sandbox);
assert(vm.runInContext('loveT("Kirish")', sandbox) === "Войти", "Russian translation missing");
vm.runInContext('setLoveLanguage("en")', sandbox);
assert(vm.runInContext('loveT("Sevgi maktublari va eslatmalar")', sandbox) === "Love letters and notes", "Letters translation missing");

console.log("LoveStory tests passed.");
