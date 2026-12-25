const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { SITE } = require("./paths");

const jsFiles = ["i18n.js", "app.js", "story.js", "pwa.js", "sw.js", "movie.js", "admin.js"];
let failed = false;

for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ["--check", path.join(SITE, file)], { encoding: "utf8" });
  if (result.status !== 0) {
    console.error(result.stderr || result.stdout);
    failed = true;
  }
}

function checkBalanced(file, open, close) {
  const text = fs.readFileSync(path.join(SITE, file), "utf8");
  const stripped = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  let depth = 0;
  for (const ch of stripped) {
    if (ch === open) depth += 1;
    if (ch === close) depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

if (!checkBalanced("style.css", "{", "}")) {
  console.error("style.css has unbalanced braces.");
  failed = true;
}

const html = fs.readFileSync(path.join(SITE, "index.html"), "utf8");
for (const id of ["languageEntry", "storyNav", "timelineSection", "gallerySection", "lettersSection", "countdownSection", "installBanner"]) {
  if (!html.includes(`id="${id}"`) && !html.includes(`id='${id}'`)) {
    console.error("index.html missing", id);
    failed = true;
  }
}

if (failed) process.exit(1);
console.log("LoveStory lint passed.");
