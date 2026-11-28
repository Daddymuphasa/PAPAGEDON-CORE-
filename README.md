# PAPAGEDON Core

PAPAGEDON is a C++20 real-time engine for AI-powered immersive music
experiences.  The goal is not to be a simple music visualizer.  The goal is to
become a runtime layer for adaptive audiovisual worlds across desktop, web,
mobile, XR, live events, LED walls, projection mapping and future platforms.

## Runtime Direction

The native visual runtime direction is **PGX**: PAPAGEDON's own preset and
render-pass model.  PGX is designed to take the strongest ideas from systems
like MilkDrop/projectM, while staying efficient, modular and owned by the
PAPAGEDON architecture.

Core PGX ideas:

- Native preset data, not `.milk` compatibility as the foundation.
- Feedback buffers and visual memory.
- Audio-reactive render passes.
- Waveform and spectrum geometry layers.
- Scene/director metadata for intelligent visual pacing.
- Future AI generation into a validated PGX/shader pipeline.

MilkDrop/projectM compatibility may become a future plugin, but it is not the
core runtime path.

## Recent PGX Runtime Work

The engine now has the first native PGX visual-memory foundation.

### Added PGX Data Contracts

New PGX runtime types were added under:

```text
engine/experience/pgx/PgxTypes.h
```

They define:

- `FeedbackSettings`
- `WaveformMode`
- `WaveformLayer`
- `RuntimeSettings`

`ExperiencePreset` now carries `pgx::RuntimeSettings`, allowing each preset to
describe how much visual memory, warp, beat displacement and audio geometry it
wants.

### Updated Built-In Presets

All built-in presets now include PGX feedback and waveform defaults.

Examples:

- Ambient presets use longer decay and softer drift.
- High-impact presets use stronger beat warp.
- Spectrum/ring-style presets request clearer audio geometry.

### Extended Shader Uniforms

`ShaderUniforms` and `ShaderManager` now pass PGX runtime controls to shaders:

- feedback decay
- feedback zoom
- feedback rotation
- feedback warp
- beat-driven feedback warp
- waveform mode
- waveform opacity/thickness/radius
- waveform bass/treble response

### Added OpenGL PGX Feedback Pipeline

The OpenGL backend now renders visuals through a visual-memory loop:

```text
Live visual shader
-> offscreen scene texture
-> PGX feedback composite pass
-> ping-pong feedback textures
-> screen
```

This means PAPAGEDON no longer has to redraw visuals from zero every frame.  The
previous composited frame can be warped, decayed and blended into the next frame,
creating the foundation for living, evolving visuals.

### Added Lightweight Waveform Preview

The default shader now previews PGX waveform intent with line/ribbon/ring-style
audio-reactive overlays.  This is a temporary preview layer; the long-term path
is a dedicated waveform/spectrum render pass driven by real audio buffers.

## DEV3PACK show

Press **D** to open the DEV3PACK section. It loads `themes/dev3pack.json`
(green / purple) and the six shaders in `engine/rendering/shaders/Dev3packPack/`.
The show starts on Build Station. Auto-shader stays on, and a drop prefers
Laser Canopy. Press **D** again to hide or show the title.

While that theme is current, the feedback preset follows the phrase unless
you lock one:

- a drop selects **Trail Hold** (long trails, then the previous frame clears)
- a build selects **Build Zoom** (the previous frame zooms tighter as energy rises)
- anything else selects **Memory Warp** (the previous frame is warped)

Press **P** to cycle those three presets yourself and leave Auto-VJ. Press
**A** to hand presets back to Auto-VJ. Existing packs are unchanged, and the
new feedback controls stay at zero on every older preset.

## PRIVATE PRO-PARTY

Press **J** for the underground-rave section. It loads
`themes/private-proparty.json` (acid green on black) and shows only the thirty
shaders in `engine/rendering/shaders/PrivatePropartyPack/`. Auto-shader stays
on and picks among those thirty from the music. The title card reads
PRIVATE PRO-PARTY, centred, with no subtitle. Press **J** once to leave
(the exit waits 400 ms, so a double tap is not an exit). Double-tap **J**
to hide or show that title without leaving the section. **T**, **B**, and
**D** leave by opening another section.

Auto-shader and Auto-VJ hold each visualizer for 20 seconds
(`kVisualizerHoldSeconds` in `engine/experience/ShowMode.h`). A drop or a beat
does not cut before that, in this section or in **V**, **D**, **T**, and **B**.

## GENERAL

Press **B** for the open library: every pack shader that is not locked to
Trance, Badman, DEV3PACK, or PRIVATE PRO-PARTY. Portfolio ports play first, in
order, then the rest. The picture is forced to the acid-green on black palette.
The title card reads GENERAL, centred. Double-tap **B** to hide or show it. A
single **B** leaves after 400 ms. The Badman pack is still in the repo; **B**
no longer opens it.

On startup, live input prefers an AUX device by name (Line In, Aux, Line,
Analog, then Stereo Mix). **I** cycles from there. The selected device is logged.

Shaders from `engine/rendering/shaders/PortfolioPack/` stay in the open
library. With no section locked, **V** (auto-shader) can land on them at
random along with the rest of the library. A locked section does not show them.

| Key | Action |
|-----|--------|
| D / D D | DEV3PACK section / toggle title |
| J / J J | PRIVATE PRO-PARTY enter or leave / toggle title |
| T / T T | TRANCE section / toggle title |
| B / B B | GENERAL section / toggle title |
| P | Cycle feedback-memory presets |
| [ ] | Previous / next shader |
| V | Auto-shader |
| A | Auto-VJ |
| F1–F7 | Theme slots |
| F8 | Reload shaders and theme |
| F9 | Demo mode |
| F10 | FX |
| F11 | Fullscreen |
| F12 | Debug overlay |
| H | Show or hide this list |
| M | Input meter |
| I | Cycle audio input |
| Space | Play / pause |
| Esc | Quit |

## Build

From the repository root:

```powershell
cmake --build build
```

Current verification status:

```text
[100%] Built target papagedon-player
```

No CTest tests are currently registered in the build.

## Celo Hackathon Track

The repo now includes a Celo hackathon path under:

```text
web3/celo
```

This track keeps PAPAGEDON's real-time C++ PGX renderer off-chain and uses Celo
as the verification layer for creator provenance, session metadata, and future
creator payments.

Start with:

```text
docs/celo-hackathon.md
```

Core Celo artifacts:

- `web3/celo/contracts/PapagedonCeloExperienceRegistry.sol`
- `web3/celo/celo-sepolia.json`
- `web3/celo/example-metadata/papagedon-celo-demo-session.json`

## Next Technical Priorities

1. Add real audio textures:
   - waveform sample buffer
   - 64-band spectrum texture
   - instant and smoothed audio features

2. Replace waveform preview with a dedicated PGX waveform pass:
   - oscilloscope line
   - radial spectrum
   - ribbon modes
   - additive blending

3. Grow PGX into a pass graph:
   - base pass
   - feedback/warp pass
   - waveform pass
   - shape pass
   - composite pass
   - transition pass

4. Add AI generation later, after PGX is strong:
   - AI generates PGX presets or shader modules.
   - Generated content is validated and compiled before hot-loading.
   - The real-time renderer stays fast and stable.
