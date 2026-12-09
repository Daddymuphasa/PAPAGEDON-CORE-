# Portfolio pack

Fullscreen ports of the generative visualizers in [Daddymuphasa/PORTFOLIO-](https://github.com/Daddymuphasa/PORTFOLIO-). They are arranged under the **3D GENERAL** section (activated with **G**). Auto-shader (**V**) in open mode can also land on them along with the rest of the library; pressing **G** locks the stage to 3D GENERAL and cycles exclusively through these 28 shaders.

| Source | Port |
|---|---|
| `lib/vision/visualizers/packs.js` nano-hex + `nano-hex.js` underglow mode 0 | `01_nano_hex.frag` |
| `packs.js` armor-scales | `02_armor_scales.frag` |
| `packs.js` obsidian-bloom | `03_obsidian_bloom.frag` |
| `packs.js` circuit-matrix | `04_circuit_matrix.frag` |
| `packs.js` electric-nexus + `electric-network.js` surge | `05_electric_nexus.frag` |
| `packs.js` gilded-reactor | `06_gilded_reactor.frag` |
| `packs.js` emerald-flux | `07_emerald_flux.frag` |
| `packs.js` halo-relay | `08_halo_relay.frag` |
| `packs.js` prism-shards | `09_prism_shards.frag` |
| `packs.js` copper-pulse | `10_copper_pulse.frag` |
| `sculptural-modes.js` sphereMode | `11_resonant_sphere.frag` |
| `sculptural-modes.js` orbitMode | `12_orbit_forge.frag` |
| `sculptural-modes.js` ribbonMode | `13_aurora_ribbons.frag` |
| `sculptural-modes.js` spireMode | `14_spectrum_spires.frag` |
| `sculptural-modes.js` galaxyMode | `15_stellar_drift.frag` |
| `sculptural-modes.js` crystalMode | `16_crystal_bloom.frag` |
| `sculptural-modes.js` helixMode | `17_double_helix.frag` |
| `sculptural-modes.js` liquidMode | `18_liquid_mirror.frag` |
| `sculptural-modes.js` pulsarMode | `19_pulsar_core.frag` |
| `sculptural-modes.js` tunnelMode | `20_wave_tunnel.frag` |
| `immersive3d.ts` neonTunnel | `21_neon_tunnel.frag` |
| `immersive3d.ts` particleGalaxy | `22_particle_galaxy.frag` |
| `immersive3d.ts` audioTerrain | `23_audio_terrain.frag` |
| `immersive3d.ts` lightCathedral | `24_light_cathedral.frag` |
| `components/app/PapagedonWorld.tsx` Pulse ring | `25_world_pulse_ring.frag` |
| `components/app/PapagedonWorld.tsx` Tunnel grid | `26_world_tunnel_grid.frag` |
| `components/app/PapagedonWorld.tsx` Deep fog | `27_world_deep_fog.frag` |
| `components/app/PapagedonWorld.tsx` Bloom | `28_world_bloom.frag` |

Not ported, and why:

- `lib/vision/visualizers/corePacks.ts` and the pack scenes in `lib/vision/scenes.ts` (Trance, Batman, Signature, Festival, Pulse, Hypnotic) only load the shader files that already live in this engine. Copying them would duplicate packs.
- `lib/papagedon/shaders.ts` is a GLSL version-header adapter, not a picture.
- `components/oracle/OracleScene.tsx` is a portfolio page: a photograph plus DOM label cards. It is not an audio visualizer, and the photograph cannot be reproduced in a fragment shader.
- `electric-network.js` is the surge behaviour of Electric Nexus, folded into `05_electric_nexus.frag` rather than a separate scene.

The 3D scenes are raymarched or drawn as 2D fields. Instanced meshes, Unreal Bloom, and the moving camera are approximated with the existing uniforms (`uTime`, `uBass`, `uMid`, `uTreble`, `uBeat`, `uEnergy`). There is no `uRoom` or crowd signal in this engine, so room energy from the portfolio is carried by `uEnergy`.
