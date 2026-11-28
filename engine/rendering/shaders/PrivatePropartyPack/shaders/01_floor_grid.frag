#version 330 core
// PRIVATE PRO-PARTY · perspective floor grid. Port of the flyer look: acid green on black.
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
    float horizon = 0.20 + uBass * 0.10;
    if (uv.y < horizon) {
        float depth = (horizon - uv.y) / (horizon + 1.05);
        float z = 1.0 / max(depth, 0.02);
        vec2 fuv = vec2(uv.x * z * 0.55, z * 0.32 + uEvolutionPhase * 0.25);
        vec2 cell = abs(fract(fuv) - 0.5);
        float grid = smoothstep(0.018 + uBeat * 0.01, 0.0, min(cell.x, cell.y) / max(z * 0.09, 0.45));
        float glow = exp(-abs(uv.y - horizon) * (8.0 - uEnergy * 3.0));
        col += acid * grid * (0.40 + uEnergy) * (0.30 + depth);
        col += pale * glow * (0.30 + uBeat);
        col += acid * glow * 0.40;
    } else {
        float spec = step(0.993, hash21(floor(uv * vec2(52.0, 32.0))));
        col += pale * spec * (0.20 + uTreble * 0.8);
        col += acid * exp(-abs(uv.y - horizon) * 5.0) * 0.28;
    }
    col *= 0.80 + 0.20 * vnoise(uv * 26.0);
    col *= smoothstep(1.55, 0.30, length(uv * vec2(0.72, 1.0)));

    fragColor = vec4(aces(col), 1.0);
}
