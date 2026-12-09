const MODE_LABELS = {
  general: { label: "GENERAL APP · C++ PGX", color: "#B6FF3C", bg: "rgba(182,255,60,0.12)" },
  three: { label: "3D SECTION · THREE.JS WORLD", color: "#00E5FF", bg: "rgba(0,229,255,0.12)" },
  customize: { label: "CUSTOMIZE · THEMES & PGX", color: "#9945FF", bg: "rgba(153,69,255,0.14)" },
  ai: { label: "AI DIRECTOR · GEMINI API", color: "#FFE082", bg: "rgba(255,224,130,0.12)" },
};

const navItems = [...document.querySelectorAll(".nav-item")];
const panels = [...document.querySelectorAll(".panel")];
const modeBadge = document.getElementById("mode-badge");
const topbarMeta = document.getElementById("topbar-meta");

const btnLaunch = document.getElementById("btn-launch-player");
const btnStop = document.getElementById("btn-stop-player");
const playerArgsInput = document.getElementById("player-args");
const playerPathHint = document.getElementById("player-path-hint");
const playerConsole = document.getElementById("player-console");
const playerPill = document.getElementById("player-pill");
const playerPillText = document.getElementById("player-pill-text");

const threeFrame = document.getElementById("three-frame");
const btnReload3d = document.getElementById("btn-reload-3d");

const themeSelect = document.getElementById("theme-select");
const themeId = document.getElementById("theme-id");
const themeName = document.getElementById("theme-name");
const colPrimary = document.getElementById("col-primary");
const colSecondary = document.getElementById("col-secondary");
const colAccent = document.getElementById("col-accent");
const colBackground = document.getElementById("col-background");
const themePreview = document.getElementById("theme-preview");
const btnSaveTheme = document.getElementById("btn-save-theme");

const sliders = [
  ["glow", "rng-glow", "val-glow"],
  ["bloom", "rng-bloom", "val-bloom"],
  ["motion", "rng-motion", "val-motion"],
  ["noise", "rng-noise", "val-noise"],
  ["distortion", "rng-distortion", "val-distortion"],
  ["transition", "rng-transition", "val-transition"],
];

const geminiKeyInput = document.getElementById("gemini-key");
const btnSaveKey = document.getElementById("btn-save-key");
const aiPrompt = document.getElementById("ai-prompt");
const btnAiGenerate = document.getElementById("btn-ai-generate");
const aiOutput = document.getElementById("ai-output");
const btnAiApply = document.getElementById("btn-ai-apply");
const aiPill = document.getElementById("ai-pill");
const aiPillText = document.getElementById("ai-pill-text");

let cachedThemes = [];
let threeUrl = "";
let lastGeneratedTheme = null;

function switchSection(section) {
  navItems.forEach((btn) => btn.classList.toggle("active", btn.dataset.section === section));
  panels.forEach((p) => p.classList.toggle("active", p.id === `panel-${section}`));
  const cfg = MODE_LABELS[section];
  modeBadge.textContent = cfg.label;
  modeBadge.style.color = cfg.color;
  modeBadge.style.background = cfg.bg;
  modeBadge.style.borderColor = `${cfg.color}55`;

  if (section === "three" && threeUrl && !threeFrame.src) {
    threeFrame.src = threeUrl;
  }
}

navItems.forEach((btn) => {
  btn.addEventListener("click", () => switchSection(btn.dataset.section));
});

function setPlayerRunning(running, pid = null) {
  btnLaunch.disabled = running;
  btnStop.disabled = !running;
  playerPill.classList.toggle("ok", running);
  playerPillText.textContent = running ? `Player: Running (${pid ?? "active"})` : "Player: Idle";
}

function updatePreview() {
  themePreview.style.background = `linear-gradient(135deg, ${colBackground.value} 0%, ${colSecondary.value} 50%, ${colPrimary.value} 100%)`;
  themePreview.style.color = colAccent.value;
}

function applyThemeToForm(theme) {
  if (!theme) return;
  themeId.value = theme.id || "";
  themeName.value = theme.name || "";
  colPrimary.value = theme.palette?.primary || "#00E5FF";
  colSecondary.value = theme.palette?.secondary || "#9945FF";
  colAccent.value = theme.palette?.accent || "#FFE082";
  colBackground.value = theme.palette?.background || "#05060C";

  const map = {
    glow: theme.glow ?? 0.68,
    bloom: theme.bloom ?? 0.62,
    motion: theme.motion ?? 1.15,
    noise: theme.noise ?? 0.08,
    distortion: theme.distortion ?? 1.0,
    transition: theme.transitionSpeed ?? 8,
  };
  for (const [key, rngId, valId] of sliders) {
    const rng = document.getElementById(rngId);
    const val = document.getElementById(valId);
    rng.value = map[key];
    val.textContent = String(map[key]);
  }
  updatePreview();
}

async function refreshThemes(selectId = null) {
  cachedThemes = await window.papagedon.listThemes();
  themeSelect.innerHTML = "";
  cachedThemes.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = `${t.name || t.id} (${t.id})`;
    themeSelect.appendChild(opt);
  });
  if (cachedThemes.length > 0) {
    const target = cachedThemes.find((t) => t.id === selectId) || cachedThemes[0];
    themeSelect.value = target.id;
    applyThemeToForm(target);
  }
}

themeSelect.addEventListener("change", () => {
  const found = cachedThemes.find((t) => t.id === themeSelect.value);
  applyThemeToForm(found);
});

[colPrimary, colSecondary, colAccent, colBackground].forEach((el) => {
  el.addEventListener("input", updatePreview);
});

sliders.forEach(([_key, rngId, valId]) => {
  const rng = document.getElementById(rngId);
  const val = document.getElementById(valId);
  rng.addEventListener("input", () => {
    val.textContent = rng.value;
  });
});

btnSaveTheme.addEventListener("click", async () => {
  try {
    const payload = {
      id: themeId.value,
      name: themeName.value,
      palette: {
        primary: colPrimary.value,
        secondary: colSecondary.value,
        accent: colAccent.value,
        background: colBackground.value,
      },
      glow: Number(document.getElementById("rng-glow").value),
      bloom: Number(document.getElementById("rng-bloom").value),
      motion: Number(document.getElementById("rng-motion").value),
      noise: Number(document.getElementById("rng-noise").value),
      distortion: Number(document.getElementById("rng-distortion").value),
      transitionSpeed: Number(document.getElementById("rng-transition").value),
    };
    const saved = await window.papagedon.saveTheme(payload);
    await refreshThemes(saved.id);
    topbarMeta.textContent = `Saved theme: ${saved.id}.json`;
  } catch (err) {
    topbarMeta.textContent = `Save failed: ${err.message}`;
  }
});

btnLaunch.addEventListener("click", async () => {
  const raw = playerArgsInput.value.trim();
  const args = raw ? raw.split(/\s+/) : [];
  playerConsole.textContent = "";
  try {
    const res = await window.papagedon.launchPlayer(args);
    setPlayerRunning(true, res.pid);
  } catch (err) {
    playerConsole.textContent = `Error: ${err.message}`;
  }
});

btnStop.addEventListener("click", async () => {
  await window.papagedon.stopPlayer();
  setPlayerRunning(false);
});

btnReload3d.addEventListener("click", () => {
  if (threeUrl) threeFrame.src = `${threeUrl}?t=${Date.now()}`;
});

btnSaveKey.addEventListener("click", async () => {
  const res = await window.papagedon.setGeminiKey(geminiKeyInput.value);
  aiPill.classList.toggle("ok", res.hasGeminiKey);
  aiPillText.textContent = res.hasGeminiKey ? "Gemini: Ready" : "Gemini: Key needed";
  geminiKeyInput.value = "";
  topbarMeta.textContent = res.hasGeminiKey ? "Gemini API key saved" : "Gemini API key cleared";
});

btnAiGenerate.addEventListener("click", async () => {
  const prompt = aiPrompt.value.trim();
  if (!prompt) return;
  btnAiGenerate.disabled = true;
  aiOutput.textContent = "Generating theme with Gemini...";
  try {
    const generated = await window.papagedon.generateTheme(prompt);
    lastGeneratedTheme = generated;
    aiOutput.textContent = JSON.stringify(generated, null, 2);
    btnAiApply.disabled = false;
  } catch (err) {
    aiOutput.textContent = `Error: ${err.message}`;
  } finally {
    btnAiGenerate.disabled = false;
  }
});

btnAiApply.addEventListener("click", async () => {
  if (!lastGeneratedTheme) return;
  const saved = await window.papagedon.saveTheme(lastGeneratedTheme);
  await refreshThemes(saved.id);
  switchSection("customize");
  topbarMeta.textContent = `AI theme "${saved.name}" saved & loaded`;
});

window.papagedon.onPlayerLog((data) => {
  playerConsole.textContent += data.text;
  playerConsole.scrollTop = playerConsole.scrollHeight;
});

window.papagedon.onPlayerStatus((status) => {
  setPlayerRunning(status.running, status.pid);
});

async function boot() {
  const info = await window.papagedon.getInfo();
  threeUrl = info.threeServerUrl;
  playerPathHint.textContent = info.playerAvailable
    ? `Binary ready: ${info.playerExe}`
    : `Binary missing (build papagedon-player first): ${info.playerExe}`;
  setPlayerRunning(info.playerRunning);
  aiPill.classList.toggle("ok", info.hasGeminiKey);
  aiPillText.textContent = info.hasGeminiKey ? "Gemini: Ready" : "Gemini: Key needed";
  topbarMeta.textContent = `${info.themesCount} themes · 3D server ready`;
  await refreshThemes();
}

boot();
