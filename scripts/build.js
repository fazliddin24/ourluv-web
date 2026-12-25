const fs = require("fs");
const path = require("path");
const { SITE } = require("./paths");

const required = [
  "index.html", "style.css", "theme.css", "theme.js", "app.js", "i18n.js", "story.js", "pwa.js", "sw.js",
  "manifest.webmanifest", "movie.html", "movie.js", "admin.html",
  "love_story_features_migration.sql", "icons/icon-192.png", "icons/icon-512.png",
  "icons/apple-touch-icon.png"
];

let failed = false;
for (const file of required) {
  const full = path.join(SITE, file);
  if (!fs.existsSync(full)) {
    console.error("Missing build file:", file);
    failed = true;
  }
}

const manifest = JSON.parse(fs.readFileSync(path.join(SITE, "manifest.webmanifest"), "utf8"));
if (manifest.display !== "standalone" || !manifest.icons?.length) {
  console.error("Manifest is missing standalone display or icons.");
  failed = true;
}

if (failed) process.exit(1);
console.log("LoveStory static build check passed.");
