#version 330 core
// PRIVATE PRO-PARTY · halftone glitch panels.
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

const vec3 ACID  = vec3(0.714, 1.000, 0.235);
const vec3 PALE  = vec3(0.910, 1.000, 0.820);
const vec3 NIGHT = vec3(0.012, 0.020, 0.012);

vec3 themed(vec3 t, vec3 f) { return dot(t, t) > 1e-4 ? t : f; }
float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
}
float hash11(float n) { return fract(sin(n) * 43758.5453); }
float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
               mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; }
    return s;
}
vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
float band(float d, float w) { return smoothstep(w, 0.0, abs(d)); }

void main() {
    vec2 uv = vUV * 2.0 - 1.0;
    uv.x *= uResolution.x / max(uResolution.y, 1.0);
    vec3 acid = themed(uPrimaryColour, ACID);
    vec3 pale = themed(uAccentColour, PALE);
    vec3 col  = themed(uBackground, NIGHT);
    vec2 p = uv * 0.5 + 0.5;
    vec2 panel = floor(p * vec2(4.0, 3.0));
    vec2 f = fract(p * vec2(4.0, 3.0));
    float kick = step(0.55, uBeat);
    f.x += (hash21(panel + floor(uTime * 8.0)) - 0.5) * kick * 0.12;
    float inside = step(0.04, f.x) * step(f.x, 0.96) * step(0.05, f.y) * step(f.y, 0.95);
    float val = clamp(0.12 + uBass * 0.55 + uMid * 0.35 + 0.25 * vnoise(panel + uTime * 0.25), 0.0, 1.0);
    vec2 dots = fract(f * 11.0) - 0.5;
    float radius = 0.05 + val * 0.42;
    float dotv = smoothstep(radius, radius - 0.06, length(dots));
    float frame = (1.0 - inside) * step(0.0, f.x) * step(f.x, 1.0);
    col += acid * dotv * inside;
    col += pale * frame * (0.30 + uTreble * 0.45);
    float flash = step(0.94, hash21(panel + floor(uTime * 5.0 + uBeat * 3.0)));
    col = mix(col, pale, flash * inside * 0.55);
    col *= 0.86 + 0.14 * vnoise(uv * 55.0);

    fragColor = vec4(aces(col), 1.0);
}
