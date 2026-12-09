import { createNanoHexVisualizer } from "/visualizers/nano-hex.js";
import { VISUALIZER_PACKS } from "/visualizers/packs.js";
import { createImmersiveVisualizer } from "/visualizers/immersive3d.js";
import { createWorldVisualizer } from "/visualizers/papagedon-world.js";

// Build the unified 3D GENERAL catalog: all 28 PORTFOLIO- visualizers verbatim.
const SCENES = [
  ...VISUALIZER_PACKS.slice(0, 10).map((p) => ({
    id: p.id,
    name: p.name,
    group: "Surface Packs",
    kind: "nano",
    packId: p.id,
  })),
  ...VISUALIZER_PACKS.slice(10).map((p) => ({
    id: p.id,
    name: p.name,
    group: "Sculptural 3D",
    kind: "nano",
    packId: p.id,
  })),
  { id: "neon-tunnel", name: "Neon Tunnel 3D", group: "Immersive 3D", kind: "immersive" },
  { id: "particle-galaxy", name: "Particle Galaxy 3D", group: "Immersive 3D", kind: "immersive" },
  { id: "audio-terrain", name: "Audio Terrain 3D", group: "Immersive 3D", kind: "immersive" },
  { id: "light-cathedral", name: "Light Cathedral 3D", group: "Immersive 3D", kind: "immersive" },
  { id: "world-pulse-ring", name: "World: Pulse Ring", group: "Papagedon World", kind: "world", look: 0 },
  { id: "world-tunnel-grid", name: "World: Tunnel Grid", group: "Papagedon World", kind: "world", look: 1 },
  { id: "world-deep-fog", name: "World: Deep Fog", group: "Papagedon World", kind: "world", look: 2 },
  { id: "world-bloom", name: "World: Bloom", group: "Papagedon World", kind: "world", look: 3 },
];

const nanoCanvas = document.getElementById("nano-canvas");
const immCanvas = document.getElementById("imm-canvas");
const worldCanvas = document.getElementById("world-canvas");
const hud = document.getElementById("hud");
const wordmark = document.getElementById("wordmark");
const toastEl = document.getElementById("toast");
const sceneNameEl = document.getElementById("scene-name");
const audioStatusEl = document.getElementById("audio-status");
const sceneListEl = document.getElementById("scene-list");
const gBtn = document.getElementById("g-btn");
const autoBtn = document.getElementById("auto-btn");
const micBtn = document.getElementById("mic-btn");
const playBtn = document.getElementById("play-btn");

const nanoViz = createNanoHexVisualizer(nanoCanvas);
let immViz = null;
let worldViz = null;

let general3dActive = true;
let showWordmark = false;
let autoCycle = true;
let currentIndex = 0;
let lastSwitch = performance.now();
let lastGPress = 0;
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("visible"), 2200);
}

function flashWordmark(durationMs = 2400) {
  wordmark.classList.add("visible");
  if (!showWordmark) {
    setTimeout(() => {
      if (!showWordmark) wordmark.classList.remove("visible");
    }, durationMs);
  }
}

function applyScene(idx) {
  currentIndex = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
  const sc = SCENES[currentIndex];
  lastSwitch = performance.now();

  nanoCanvas.classList.toggle("hidden", sc.kind !== "nano");
  immCanvas.classList.toggle("hidden", sc.kind !== "immersive");
  worldCanvas.classList.toggle("hidden", sc.kind !== "world");

  if (sc.kind === "nano") {
    nanoViz.setVariant(sc.packId);
  } else if (sc.kind === "immersive") {
    (immViz ??= createImmersiveVisualizer(immCanvas)).setScene(sc.id);
  } else if (sc.kind === "world") {
    (worldViz ??= createWorldVisualizer(worldCanvas))?.setLook(sc.look);
  }

  sceneNameEl.textContent = `${String(currentIndex + 1).padStart(2, "0")} · ${sc.name}`;
  document.querySelectorAll(".scene-btn").forEach((el, i) => {
    el.classList.toggle("active", i === currentIndex);
  });
  showToast(`3D GENERAL · ${sc.name}`);
}

// Build grouped sidebar list
let lastGroup = "";
SCENES.forEach((sc, i) => {
  if (sc.group !== lastGroup) {
    lastGroup = sc.group;
    const lbl = document.createElement("div");
    lbl.className = "group-label";
    lbl.textContent = sc.group;
    sceneListEl.appendChild(lbl);
  }
  const btn = document.createElement("button");
  btn.className = "scene-btn";
  btn.innerHTML = `<span>${sc.name}</span><span class="idx">${String(i + 1).padStart(2, "0")}</span>`;
  btn.addEventListener("click", () => {
    autoCycle = false;
    autoBtn.classList.remove("active");
    applyScene(i);
  });
  sceneListEl.appendChild(btn);
});

// ── Audio engine (Mic, File, or /audio/test.mp3 fallback) ─────────────────────
let audioCtx = null;
let analyser = null;
let freqData = null;
let mediaEl = null;
let mediaSrc = null;
let micStream = null;
let micSrc = null;
let prevBass = 0;
let beatHold = 0;

function ensureAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.72;
    freqData = new Uint8Array(analyser.frequencyBinCount);
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}

async function toggleMic() {
  try {
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
      micSrc?.disconnect();
      micSrc = null;
      micBtn.classList.remove("active");
      audioStatusEl.textContent = "Ambient pulse · drop audio or press M for mic";
      return;
    }
    ensureAudio();
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    micSrc = audioCtx.createMediaStreamSource(micStream);
    micSrc.connect(analyser);
    micBtn.classList.add("active");
    audioStatusEl.textContent = "Live Mic / AUX active";
    showToast("Live Mic / AUX active");
  } catch (err) {
    audioStatusEl.textContent = "Mic blocked or unavailable";
    showToast("Mic unavailable");
  }
}

function loadAudioUrl(url, label) {
  ensureAudio();
  if (!mediaEl) {
    mediaEl = new Audio();
    mediaEl.crossOrigin = "anonymous";
    mediaEl.loop = true;
    mediaSrc = audioCtx.createMediaElementSource(mediaEl);
    mediaSrc.connect(analyser);
    analyser.connect(audioCtx.destination);
  }
  mediaEl.src = url;
  mediaEl.play().then(() => {
    playBtn.classList.add("active");
    playBtn.textContent = "Pause";
    audioStatusEl.textContent = `Playing: ${label}`;
  }).catch(() => {
    audioStatusEl.textContent = `Ready: ${label} (press Space)`;
  });
}

function togglePlayPause() {
  if (!mediaEl) {
    loadAudioUrl("/audio/test.mp3", "test.mp3");
    return;
  }
  ensureAudio();
  if (mediaEl.paused) {
    mediaEl.play();
    playBtn.classList.add("active");
    playBtn.textContent = "Pause";
  } else {
    mediaEl.pause();
    playBtn.classList.remove("active");
    playBtn.textContent = "Play";
  }
}

function sampleAudio(t) {
  if (analyser && freqData && (micStream || (mediaEl && !mediaEl.paused))) {
    analyser.getByteFrequencyData(freqData);
    const bandAvg = (start, end) => {
      let s = 0;
      const hi = Math.min(end, freqData.length);
      for (let i = start; i < hi; i++) s += freqData[i];
      return s / Math.max(1, hi - start) / 255;
    };
    const bass = Math.min(1, bandAvg(1, 10) * 1.45);
    const mid = Math.min(1, bandAvg(10, 64) * 1.35);
    const treble = Math.min(1, bandAvg(64, 240) * 1.6);
    const energy = Math.min(1, bass * 0.45 + mid * 0.35 + treble * 0.25);
    const beatHit = bass > 0.42 && bass - prevBass > 0.08;
    prevBass = bass;
    if (beatHit) beatHold = 1;
    else beatHold = Math.max(0, beatHold - 0.08);
    return {
      bass, mid, treble, energy,
      intensity: energy,
      pulse: beatHit ? bass : 0,
      beat: beatHold,
      room: energy,
      crowd: energy * 0.8,
    };
  }
  // Organic idle pulse when no audio source is active yet
  const beatWave = Math.pow(Math.max(0, Math.sin(t * 2.1)), 10);
  const bass = 0.28 + 0.38 * beatWave;
  const mid = 0.24 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.3));
  const treble = 0.18 + 0.14 * (0.5 + 0.5 * Math.sin(t * 3.1));
  const energy = 0.32 + 0.25 * beatWave;
  return {
    bass, mid, treble, energy,
    intensity: energy,
    pulse: beatWave > 0.6 ? bass : 0,
    beat: beatWave,
    room: energy * 0.85,
    crowd: 0.2,
  };
}

function toggle3DGeneral(isDoubleTap = false) {
  if (isDoubleTap && general3dActive) {
    showWordmark = !showWordmark;
    wordmark.classList.toggle("visible", showWordmark);
    showToast(`3D GENERAL title: ${showWordmark ? "on" : "off"}`);
    return;
  }
  general3dActive = !general3dActive;
  autoCycle = general3dActive;
  autoBtn.classList.toggle("active", autoCycle);
  gBtn.classList.toggle("off", !general3dActive);
  gBtn.textContent = general3dActive ? "G · ACTIVE" : "G · PAUSED";
  if (general3dActive) {
    flashWordmark(2200);
    showToast("3D GENERAL · active");
  } else {
    showWordmark = false;
    wordmark.classList.remove("visible");
    showToast("3D GENERAL · paused");
  }
}

// ── UI & Keyboard bindings ───────────────────────────────────────────────────
document.getElementById("prev-btn").addEventListener("click", () => {
  autoCycle = false; autoBtn.classList.remove("active");
  applyScene(currentIndex - 1);
});
document.getElementById("next-btn").addEventListener("click", () => {
  autoCycle = false; autoBtn.classList.remove("active");
  applyScene(currentIndex + 1);
});
autoBtn.addEventListener("click", () => {
  autoCycle = !autoCycle;
  autoBtn.classList.toggle("active", autoCycle);
  showToast(`Auto-cycle: ${autoCycle ? "on" : "off"}`);
});
gBtn.addEventListener("click", () => toggle3DGeneral(false));
micBtn.addEventListener("click", toggleMic);
playBtn.addEventListener("click", togglePlayPause);
document.getElementById("fs-btn").addEventListener("click", () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
});
document.getElementById("file-input").addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (file) loadAudioUrl(URL.createObjectURL(file), file.name);
});

window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => {
  e.preventDefault();
  const file = e.dataTransfer?.files?.[0];
  if (file && file.type.startsWith("audio/")) {
    loadAudioUrl(URL.createObjectURL(file), file.name);
  }
});

window.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT") return;
  const k = e.key.toLowerCase();
  if (k === "g") {
    const now = performance.now();
    const dbl = now - lastGPress < 400;
    lastGPress = now;
    toggle3DGeneral(dbl);
  } else if (e.key === "[" || e.key === "ArrowLeft") {
    autoCycle = false; autoBtn.classList.remove("active");
    applyScene(currentIndex - 1);
  } else if (e.key === "]" || e.key === "ArrowRight") {
    autoCycle = false; autoBtn.classList.remove("active");
    applyScene(currentIndex + 1);
  } else if (k === "v" || k === "a") {
    autoCycle = !autoCycle;
    autoBtn.classList.toggle("active", autoCycle);
    showToast(`Auto-cycle: ${autoCycle ? "on" : "off"}`);
  } else if (k === "h") {
    hud.classList.toggle("collapsed");
  } else if (k === "m") {
    toggleMic();
  } else if (e.code === "Space") {
    e.preventDefault();
    togglePlayPause();
  } else if (k === "f") {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }
});

// ── Render loop ──────────────────────────────────────────────────────────────
applyScene(0);
flashWordmark(2600);

function frame(now) {
  requestAnimationFrame(frame);
  if (autoCycle && now - lastSwitch > 16000) {
    applyScene(currentIndex + 1);
  }
  const s = sampleAudio(now / 1000);
  const sc = SCENES[currentIndex];
  if (sc.kind === "nano") {
    nanoViz.render(s);
  } else if (sc.kind === "immersive" && immViz) {
    immViz.render(s);
  } else if (sc.kind === "world" && worldViz) {
    worldViz.render(s);
  }
}
requestAnimationFrame(frame);
