#version 330 core
// DEV3PACK · Build Station
// A hall. The far wall is a bank of screens, and more of them light as
// uEnergy rises. A beat sweeps one row. Green / purple brand palette.
in  vec2 vUV;
out vec4 fragColor;

uniform float uTime;
uniform vec2  uResolution;
uniform float uBass;
uniform float uMid;
uniform float uTreble;
uniform float uBeat;
uniform float uEnergy;
uniform float uIntensity;
uniform float uEvolutionPhase;
uniform vec3  uPrimaryColour;
uniform vec3  uSecondaryColour;
uniform vec3  uAccentColour;
uniform vec3  uBackground;

const vec3 SOL_GREEN  = vec3(0.078, 0.945, 0.584);
const vec3 SOL_PURPLE = vec3(0.600, 0.271, 1.000);
const vec3 SOL_CYAN   = vec3(0.502, 0.925, 1.000);
const vec3 SOL_NIGHT  = vec3(0.027, 0.004, 0.059);

vec3  themed(vec3 t, vec3 f) { return dot(t, t) > 1e-4 ? t : f; }
float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
}
vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
    vec2 uv = vUV * 2.0 - 1.0;
    uv.x *= uResolution.x / max(uResolution.y, 1.0);

    vec3 GREEN  = themed(uPrimaryColour, SOL_GREEN);
    vec3 PURPLE = themed(uSecondaryColour, SOL_PURPLE);
    vec3 CYAN   = themed(uAccentColour, SOL_CYAN);
    vec3 NIGHT  = themed(uBackground, SOL_NIGHT);

    float energy = clamp(uEnergy, 0.0, 1.0);
    float t = uTime * 0.15;

    vec3 col = NIGHT;

    // Ceiling wash and side walls.
    float ceiling = smoothstep(0.15, 0.95, uv.y);
    col += PURPLE * ceiling * (0.08 + energy * 0.12);
    float walls = smoothstep(0.55, 1.35, abs(uv.x));
    col += GREEN * walls * 0.05 * (0.4 + uBass);

    // Screen wall. Column and row counts climb with energy, and a screen
    // whose hash sits above the energy level stays dark.
    float cols = mix(3.0, 18.0, energy);
    float rows = mix(2.0, 8.0, energy);
    vec2 wall = vec2(uv.x * 0.42 + 0.5, (uv.y + 0.05) / 0.95);
    float onWall = step(0.0, wall.x) * step(wall.x, 1.0) * step(0.08, wall.y) * step(wall.y, 0.92);
    vec2 g = vec2(wall.x * cols, wall.y * rows);
    vec2 cell = floor(g);
    vec2 f = fract(g);
    float id = hash21(cell + 3.1);
    float admitted = step(id * 0.85, energy + 0.08);
    float bezel = step(0.07, f.x) * step(f.x, 0.93) * step(0.10, f.y) * step(f.y, 0.90);
    float scan = 0.65 + 0.35 * sin(f.y * 48.0 + t * 6.0 + id * 9.0);
    float sweepRow = abs(cell.y - floor(fract(uEvolutionPhase) * rows));
    float sweep = exp(-sweepRow * sweepRow) * (0.35 + uBeat);
    vec3 screen = mix(PURPLE, GREEN, id);
    screen = mix(screen, CYAN, step(0.82, id));
    float code = step(0.55, hash21(cell + floor(f * vec2(14.0, 8.0))));
    col += screen * bezel * admitted * onWall * scan * (0.35 + uMid * 0.45 + code * 0.25 + sweep);
    col += NIGHT * (1.0 - bezel) * onWall * 0.15;

    // Floor rushing toward the wall.
    float floorMask = smoothstep(0.02, -0.55, uv.y);
    float depth = 1.0 / max(-uv.y, 0.04);
    vec2 floorUv = vec2(uv.x * depth, depth + t * (0.4 + uBass));
    vec2 fg = abs(fract(floorUv * vec2(2.2, 1.0)) - 0.5);
    float fline = min(fg.x, fg.y);
    float grid = smoothstep(0.045, 0.0, fline);
    col += mix(PURPLE, GREEN, 0.5 + 0.5 * sin(floorUv.y)) * grid * floorMask * (0.25 + energy * 0.55);

    float vig = smoothstep(1.45, 0.25, length(uv));
    col *= vig;
    col = aces(col * (0.85 + uIntensity * 0.35));
    fragColor = vec4(col, 1.0);
}
