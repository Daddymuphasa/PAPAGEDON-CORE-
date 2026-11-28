#version 330 core
// DEV3PACK · Campus Grid
// Booths on a perspective floor. Bass lifts the columns. Treble
// flickers the little windows. Energy adds more rows of stations.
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
    p = fract(p * vec2(234.12, 89.17));
    p += dot(p, p + 22.4);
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
    vec3 col = NIGHT;
    col += PURPLE * smoothstep(-0.1, 0.8, uv.y) * 0.08;

    float horizon = 0.18;
    float below = step(uv.y, horizon);
    float depth = 1.0 / max(horizon - uv.y, 0.03);
    float lanes = mix(3.0, 7.0, energy);
    vec2 p = vec2(uv.x * depth, depth * 0.35 + uEvolutionPhase * 0.35);
    vec2 cell = floor(vec2(p.x * lanes, p.y));
    vec2 f = fract(vec2(p.x * lanes, p.y));
    float id = hash21(cell);

    float booth = step(0.18, f.x) * step(f.x, 0.82) * step(0.15, f.y) * step(f.y, 0.88);
    float height = (0.18 + id * 0.35 + uBass * 0.45 + uBeat * 0.12) * below;
    float column = step(0.38, f.x) * step(f.x, 0.62);
    float risen = step(f.y, height);
    vec3 boothCol = mix(PURPLE, GREEN, id);
    col += boothCol * booth * below * (0.15 + energy * 0.25);
    col += mix(GREEN, CYAN, id) * column * risen * below * (0.45 + uBass);

    float window = step(0.25, fract(f.x * 5.0)) * step(0.3, fract(f.y * 4.0 + uTime));
    col += CYAN * window * booth * below * uTreble * 0.8;

    float lane = smoothstep(0.04, 0.0, abs(fract(p.x * lanes) - 0.5) - 0.42);
    col += GREEN * lane * below * (0.12 + energy * 0.2);

    // Horizon glow.
    col += GREEN * exp(-abs(uv.y - horizon) * 18.0) * (0.15 + energy * 0.4 + uBeat * 0.3);

    float vig = smoothstep(1.5, 0.2, length(uv));
    col *= vig;
    col = aces(col * (0.9 + uIntensity * 0.3 + uMid * 0.1));
    fragColor = vec4(col, 1.0);
}
