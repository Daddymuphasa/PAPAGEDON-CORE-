#version 330 core
// PRIVATE PRO-PARTY · scratched brush data panels.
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
    float scratch = 0.0;
    for (int i = 0; i < 7; i++) {
        float fi = float(i);
        float ang = hash11(fi * 3.1) * 2.6;
        vec2 dir = vec2(cos(ang), sin(ang));
        float d = abs(dot(uv, vec2(-dir.y, dir.x)) - (hash11(fi + 5.0) - 0.5) * 1.5);
        float along = floor(dot(uv, dir) * 28.0);
        scratch += band(d, 0.0035) * step(0.62, hash11(along + fi * 9.0));
    }
    vec2 cell = fract(uv * vec2(3.0, 2.0) + 0.5);
    vec2 id = floor(uv * vec2(3.0, 2.0) + 0.5);
    float inside = step(0.07, cell.x) * step(cell.x, 0.93) * step(0.10, cell.y) * step(cell.y, 0.90);
    float bars = 0.0;
    for (int k = 0; k < 4; k++) {
        float yy = 0.24 + float(k) * 0.16;
        float w = 0.18 + 0.62 * hash21(id + float(k) + floor(uEvolutionPhase * 0.5));
        w *= 0.35 + uEnergy * 0.85;
        bars += band(cell.y - yy, 0.025) * step(cell.x, 0.14 + w * 0.7) * step(0.14, cell.x);
    }
    col += acid * inside * (0.10 + bars * (0.65 + uBeat * 0.5));
    col += pale * (1.0 - inside) * 0.05 * step(length(uv), 1.2);
    col += pale * scratch * (0.40 + uTreble * 0.5);
    col += acid * scratch * 0.25;
    col *= 0.84 + 0.16 * vnoise(uv * 33.0);

    fragColor = vec4(aces(col), 1.0);
}
