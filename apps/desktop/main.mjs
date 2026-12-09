import { app, BrowserWindow, ipcMain } from "electron";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isPackaged = app.isPackaged;
const repoRoot = isPackaged ? process.resourcesPath : path.resolve(__dirname, "../..");

const paths = {
  threeDDir: isPackaged
    ? path.join(process.resourcesPath, "3d-general")
    : path.join(repoRoot, "apps", "3d-general"),
  themesDir: isPackaged
    ? path.join(process.resourcesPath, "themes")
    : path.join(repoRoot, "themes"),
  playerExe: isPackaged
    ? path.join(process.resourcesPath, "player", "papagedon-player.exe")
    : path.join(repoRoot, "build", "apps", "player", "papagedon-player.exe"),
  playerCwd: isPackaged ? process.resourcesPath : repoRoot,
  configDir: path.join(app.getPath("userData"), "papagedon-config.json"),
};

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

let mainWindow = null;
let threeServer = null;
let threeServerUrl = "";
let playerProcess = null;

function readSavedConfig() {
  try {
    if (fs.existsSync(paths.configDir)) {
      return JSON.parse(fs.readFileSync(paths.configDir, "utf8"));
    }
  } catch {
    // ignore corrupt config
  }
  return {};
}

function writeSavedConfig(patch) {
  const next = { ...readSavedConfig(), ...patch };
  fs.mkdirSync(path.dirname(paths.configDir), { recursive: true });
  fs.writeFileSync(paths.configDir, JSON.stringify(next, null, 2), "utf8");
  return next;
}

function getGeminiApiKey() {
  return process.env.GEMINI_API_KEY || readSavedConfig().geminiApiKey || "";
}

function startThreeServer() {
  return new Promise((resolve, reject) => {
    const threeDir = path.join(paths.threeDDir, "node_modules", "three");
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const sendFile = (filePath) => {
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
      };

      if (urlPath === "/" || urlPath === "/index.html") {
        return sendFile(path.join(paths.threeDDir, "index.html"));
      }
      if (urlPath.startsWith("/three/")) {
        const rel = urlPath.slice("/three/".length);
        const target = path.resolve(threeDir, rel);
        if (!target.startsWith(threeDir)) {
          res.writeHead(403);
          return res.end("Forbidden");
        }
        return sendFile(target);
      }
      if (urlPath === "/audio/test.mp3" || urlPath === "/audio/test.wav") {
        const file = path.join(repoRoot, urlPath.slice("/audio/".length));
        return sendFile(file);
      }
      const safeRel = path
        .normalize(urlPath)
        .replace(/^(\.\.[/\\])+/, "")
        .replace(/^[/\\]+/, "");
      const target = path.resolve(paths.threeDDir, safeRel);
      if (!target.startsWith(paths.threeDDir)) {
        res.writeHead(403);
        return res.end("Forbidden");
      }
      return sendFile(target);
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      threeServer = server;
      threeServerUrl = `http://127.0.0.1:${addr.port}`;
      resolve(threeServerUrl);
    });
  });
}

function sendToRenderer(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1460,
    height: 920,
    minWidth: 1120,
    minHeight: 720,
    backgroundColor: "#05060C",
    title: "PAPAGEDON",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.mjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, "renderer", "index.html"));
}

function listThemes() {
  if (!fs.existsSync(paths.themesDir)) return [];
  const files = fs.readdirSync(paths.themesDir).filter((f) => f.endsWith(".json"));
  const themes = [];
  for (const file of files) {
    try {
      const raw = JSON.parse(fs.readFileSync(path.join(paths.themesDir, file), "utf8"));
      themes.push({ ...raw, _file: file });
    } catch {
      // skip invalid JSON
    }
  }
  return themes.sort((a, b) => (a.name || a.id || "").localeCompare(b.name || b.id || ""));
}

function registerIpc() {
  ipcMain.handle("app:getInfo", () => ({
    isPackaged,
    threeServerUrl,
    playerAvailable: fs.existsSync(paths.playerExe),
    playerExe: paths.playerExe,
    playerRunning: Boolean(playerProcess && !playerProcess.killed),
    hasGeminiKey: Boolean(getGeminiApiKey()),
    themesCount: listThemes().length,
  }));

  ipcMain.handle("themes:list", () => listThemes());

  ipcMain.handle("themes:save", (_event, theme) => {
    const id = String(theme?.id || "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!id) throw new Error("Theme id is required.");
    const clean = {
      id,
      name: String(theme.name || id.toUpperCase()),
      palette: {
        primary: theme.palette?.primary || "#00E5FF",
        secondary: theme.palette?.secondary || "#9945FF",
        accent: theme.palette?.accent || "#FFE082",
        background: theme.palette?.background || "#05060C",
      },
      glow: Number(theme.glow ?? 0.68),
      bloom: Number(theme.bloom ?? 0.62),
      motion: Number(theme.motion ?? 1.15),
      noise: Number(theme.noise ?? 0.08),
      distortion: Number(theme.distortion ?? 1.0),
      transitionSpeed: Number(theme.transitionSpeed ?? 8),
    };
    fs.mkdirSync(paths.themesDir, { recursive: true });
    const outFile = path.join(paths.themesDir, `${id}.json`);
    fs.writeFileSync(outFile, JSON.stringify(clean, null, 2), "utf8");
    return { ...clean, _file: `${id}.json` };
  });

  ipcMain.handle("player:launch", (_event, args = []) => {
    if (!fs.existsSync(paths.playerExe)) {
      throw new Error(`Player binary not found at ${paths.playerExe}`);
    }
    if (playerProcess && !playerProcess.killed) {
      return { running: true, pid: playerProcess.pid };
    }
    const cliArgs = Array.isArray(args) ? args.map(String) : [];
    playerProcess = spawn(paths.playerExe, cliArgs, {
      cwd: paths.playerCwd,
      windowsHide: false,
    });
    sendToRenderer("player:status", { running: true, pid: playerProcess.pid });

    playerProcess.stdout?.on("data", (chunk) => {
      sendToRenderer("player:log", { stream: "stdout", text: chunk.toString() });
    });
    playerProcess.stderr?.on("data", (chunk) => {
      sendToRenderer("player:log", { stream: "stderr", text: chunk.toString() });
    });
    playerProcess.on("exit", (code, signal) => {
      sendToRenderer("player:log", {
        stream: "system",
        text: `papagedon-player exited (code=${code ?? "null"}, signal=${signal ?? "none"})\n`,
      });
      playerProcess = null;
      sendToRenderer("player:status", { running: false, pid: null });
    });
    return { running: true, pid: playerProcess.pid };
  });

  ipcMain.handle("player:stop", () => {
    if (playerProcess && !playerProcess.killed) {
      playerProcess.kill();
      playerProcess = null;
    }
    sendToRenderer("player:status", { running: false, pid: null });
    return { running: false };
  });

  ipcMain.handle("ai:setKey", (_event, apiKey) => {
    writeSavedConfig({ geminiApiKey: String(apiKey || "").trim() });
    return { hasGeminiKey: Boolean(getGeminiApiKey()) };
  });

  ipcMain.handle("ai:generateTheme", async (_event, prompt) => {
    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      throw new Error("Gemini API key is not set. Add it in the AI Director settings.");
    }
    const ai = new GoogleGenAI({ apiKey });
    const instruction = `You are the PAPAGEDON Visual Director. Generate a single JSON theme object for a real-time music visualizer based on the user's vibe/prompt.
Return ONLY valid JSON matching this exact schema:
{
  "id": "kebab-case-slug",
  "name": "SHORT DISPLAY NAME",
  "palette": {
    "primary": "#RRGGBB",
    "secondary": "#RRGGBB",
    "accent": "#RRGGBB",
    "background": "#RRGGBB"
  },
  "glow": 0.0-1.5,
  "bloom": 0.0-1.5,
  "motion": 0.2-2.5,
  "noise": 0.0-1.0,
  "distortion": 0.0-2.0,
  "transitionSpeed": 1-20
}
User prompt: ${String(prompt || "").trim()}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: instruction,
      config: { responseMimeType: "application/json" },
    });

    const text = response.text?.trim() || "{}";
    return JSON.parse(text);
  });
}

app.whenReady().then(async () => {
  await startThreeServer();
  registerIpc();
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (playerProcess && !playerProcess.killed) {
    playerProcess.kill();
  }
  if (threeServer) {
    threeServer.close();
  }
  if (process.platform !== "darwin") app.quit();
});
