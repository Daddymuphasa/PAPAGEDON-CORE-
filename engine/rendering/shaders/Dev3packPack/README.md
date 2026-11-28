# DEV3PACK Show Pack

Six fragment shaders for the DEV3PACK section. Press **D** in the player.
The show opens on Build Station and the auto-shader director moves through the
pack with the music. A drop prefers Laser Canopy (energy tier `peak`).

| # | Name | Energy | What it shows |
|---|------|--------|----------------|
| 01 | Build Station | medium | Hall whose screen-wall density follows energy |
| 02 | Solana Lattice | high | Green/purple lattice stepped once per beat |
| 03 | Laser Canopy | peak | Beams fill the frame when energy peaks |
| 04 | Proof Ring | high | Concentric seal rings expanding on the beat |
| 05 | Campus Grid | medium | Booth floor; bass lifts the columns |
| 06 | Memory Warp | low | Sparse ink so the previous frame stays the picture |

Uniforms are the existing set only: `uTime`, `uResolution`, `uEvolutionPhase`,
`uBass`, `uMid`, `uTreble`, `uBeat`, `uEnergy`, `uIntensity`, and the four
theme colours. In this section the runtime advances `uEvolutionPhase` by one
unit per beat, which is how the lattice locks to BPM.

Theme file: `themes/dev3pack.json` (also copied here as `dev3pack-theme.json`).
