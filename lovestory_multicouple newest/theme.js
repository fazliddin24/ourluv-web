// Light and dark appearance. Saved choice wins; otherwise the device preference is used.
const LOVE_THEME_KEY = "lovestory_theme";

function preferredLoveTheme() {
  const saved = localStorage.getItem(LOVE_THEME_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function applyLoveTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", next === "dark" ? "#1b1418" : "#f6f1ea");
  document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
    const dark = next === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    btn.setAttribute("aria-label", dark ? "Yorug‘ rejim" : "Qorong‘u rejim");
    btn.textContent = dark ? "Yorug‘" : "Qorong‘u";
    btn.dataset.loveOriginal = undefined;
    if (btn.firstChild) btn.firstChild.__loveOriginal = undefined;
  });
  if (typeof applyLoveLanguage === "function") applyLoveLanguage();
}
function setLoveTheme(theme) {
  localStorage.setItem(LOVE_THEME_KEY, theme === "dark" ? "dark" : "light");
  applyLoveTheme(theme);
}
applyLoveTheme(preferredLoveTheme());
document.addEventListener("DOMContentLoaded", () => {
  applyLoveTheme(preferredLoveTheme());
  document.querySelectorAll("[data-theme-toggle]").forEach(btn => {
    btn.addEventListener("click", () => {
      setLoveTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });
  });
});
window.addEventListener("lovestory:language", () => applyLoveTheme(document.documentElement.dataset.theme || preferredLoveTheme()));
