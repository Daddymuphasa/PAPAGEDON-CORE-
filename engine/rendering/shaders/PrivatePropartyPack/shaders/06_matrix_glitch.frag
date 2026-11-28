#version 330 core
// PRIVATE PRO-PARTY · glitch code rain.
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
    float slice = floor((uv.y * 0.5 + 0.5) * 22.0);
    float tear = step(0.78, hash11(slice + floor(uTime * 7.0 + uBeat * 5.0)));
    vec2 p = uv;
    p.x += tear * (hash11(slice + 3.0) - 0.5) * 0.35 * (0.35 + uBeat);
    float columns = 40.0;
    float x = p.x * 0.5 + 0.5;
    float cid = floor(x * columns);
    float frozen = step(0.90, hash11(cid));
    float rnd = hash11(cid + 8.0);
    float speed = mix((0.5 + rnd) * (0.6 + uEnergy * 1.3), 0.05, frozen);
    float y = p.y * 0.5 + 0.5 + uTime * speed + rnd * 11.0;
    vec2 g = vec2(fract(x * columns), fract(y * 20.0));
    float bit = step(0.48, hash21(floor(g * vec2(4.0, 6.0)) + vec2(cid, floor(y * 20.0))));
    float streak = fract(y * 0.06);
    col += acid * bit * pow(1.0 - streak, 1.5) * (0.35 + uBass);
    col += pale * bit * smoothstep(0.08, 0.0, streak);
    col += pale * tear * 0.18 * (0.4 + uEnergy);
    col *= 0.8 + 0.2 * vnoise(p * 70.0);

    fragColor = vec4(aces(col), 1.0);
}
