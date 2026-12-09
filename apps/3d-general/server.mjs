import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
const threeDir = path.join(__dirname, "node_modules", "three");
const port = Number(process.env.PORT || 4173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

function sendFile(res, filePath) {
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": "no-store",
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  if (urlPath === "/" || urlPath === "/index.html") {
    return sendFile(res, path.join(__dirname, "index.html"));
  }
  if (urlPath.startsWith("/three/")) {
    const rel = urlPath.slice("/three/".length);
    const target = path.resolve(threeDir, rel);
    if (!target.startsWith(threeDir)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    return sendFile(res, target);
  }
  if (urlPath === "/audio/test.mp3" || urlPath === "/audio/test.wav") {
    const file = path.join(repoRoot, urlPath.slice("/audio/".length));
    return sendFile(res, file);
  }
  const safeRel = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "").replace(/^[/\\]+/, "");
  const target = path.resolve(__dirname, safeRel);
  if (!target.startsWith(__dirname)) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  return sendFile(res, target);
});

server.on("error", (err) => {
  if (err && err.code === "EADDRINUSE") {
    console.log(`[3D GENERAL] Already running on http://127.0.0.1:${port}`);
    process.exit(0);
  }
  console.error(err);
  process.exit(1);
});

server.listen(port, "127.0.0.1", () => {
  console.log(`[3D GENERAL] Serving PAPAGEDON 3D GENERAL at http://127.0.0.1:${port}`);
});
