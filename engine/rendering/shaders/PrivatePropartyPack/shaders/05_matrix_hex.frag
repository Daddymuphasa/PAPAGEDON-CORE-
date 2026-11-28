#version 330 core
// PRIVATE PRO-PARTY · hex column code rain.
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
    float rows = 16.0;
    float y = uv.y * 0.5 + 0.5;
    float row = floor(y * rows);
    float x = uv.x * 0.5 + 0.5 + mod(row, 2.0) * (0.5 / 26.0);
    float cid = floor(x * 26.0);
    float rnd = hash11(cid + row * 0.01);
    float fall = y * rows + uTime * (0.8 + rnd * 1.6) * (0.5 + uEnergy) + rnd * 9.0;
    vec2 g = vec2(fract(x * 26.0), fract(fall));
    vec2 q = abs(g - 0.5);
    float diamond = smoothstep(0.42, 0.28, q.x + q.y);
    float on = step(0.55, hash21(vec2(cid, floor(fall))));
    float streak = fract(fall * 0.08);
    float trail = pow(1.0 - streak, 1.4);
    col += acid * diamond * on * trail * (0.45 + uMid * 0.4);
    col += pale * diamond * on * smoothstep(0.12, 0.0, streak) * (0.4 + uBeat);
    col *= 0.84 + 0.16 * vnoise(uv * 22.0);

    fragColor = vec4(aces(col), 1.0);
}
