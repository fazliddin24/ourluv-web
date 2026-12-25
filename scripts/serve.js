const http = require("http");
const fs = require("fs");
const path = require("path");
const { SITE } = require("./paths");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml"
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  let file = decodeURIComponent(url.pathname);
  if (file === "/") file = "/index.html";
  if (file === "/movie") file = "/movie.html";
  if (file === "/admin") file = "/admin.html";
  const full = path.normalize(path.join(SITE, file));
  if (!full.startsWith(SITE)) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  fs.readFile(full, (error, data) => {
    if (error) {
      res.writeHead(404); res.end("Not found"); return;
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(full)] || "application/octet-stream" });
    res.end(data);
  });
});

const port = Number(process.env.PORT || 4173);
server.listen(port, "127.0.0.1", () => {
  console.log(`LoveStory running at http://127.0.0.1:${port}`);
});
