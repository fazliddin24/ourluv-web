// Installable LoveStory PWA helpers.
const INSTALL_DISMISS_KEY = "lovestory_install_dismissed";
let deferredInstallPrompt = null;

function isStandaloneApp() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}
function isIosSafari() {
  const ua = window.navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
}
function setInstallVisible(show) {
  const banner = document.getElementById("installBanner");
  const button = document.getElementById("installAppBtn");
  if (banner) banner.classList.toggle("hidden", !show);
  if (button) button.classList.toggle("hidden", !show);
}
function dismissInstall() {
  try { localStorage.setItem(INSTALL_DISMISS_KEY, "1"); } catch {}
  setInstallVisible(false);
}
async function promptInstall() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice.catch(() => ({ outcome: "dismissed" }));
    deferredInstallPrompt = null;
    if (choice.outcome !== "accepted") dismissInstall();
    else setInstallVisible(false);
    return;
  }
  if (isIosSafari()) {
    const hint = document.getElementById("installHint");
    if (hint) hint.textContent = loveT("iPhone’da ulashish tugmasini bosing va “Bosh ekranga qo‘shish”ni tanlang.");
  }
}
function setupInstallUi() {
  if (isStandaloneApp() || localStorage.getItem(INSTALL_DISMISS_KEY)) {
    setInstallVisible(false);
    return;
  }
  document.getElementById("installAppBtn")?.addEventListener("click", promptInstall);
  document.getElementById("installConfirmBtn")?.addEventListener("click", promptInstall);
  document.getElementById("installLaterBtn")?.addEventListener("click", dismissInstall);
  if (isIosSafari()) setInstallVisible(true);
}
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (!localStorage.getItem(INSTALL_DISMISS_KEY) && !isStandaloneApp()) setInstallVisible(true);
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  setInstallVisible(false);
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => console.debug("SW:", error));
  });
}
document.addEventListener("DOMContentLoaded", setupInstallUi);
