#version 330 core
// PRIVATE PRO-PARTY · matrix code rain.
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
    float columns = 46.0;
    float x = uv.x * 0.5 + 0.5;
    float cid = floor(x * columns);
    float rnd = hash11(cid + 2.0);
    float speed = (0.40 + rnd) * (0.55 + uEnergy * 1.50);
    float y = uv.y * 0.5 + 0.5 + uTime * speed + rnd * 17.0;
    float cell = floor(y * 24.0);
    vec2 g = vec2(fract(x * columns), fract(y * 24.0));
    vec2 pix = floor(g * vec2(3.0, 5.0));
    float bit = step(0.40, hash21(pix + hash21(vec2(cid, cell))));
    vec2 pf = fract(g * vec2(3.0, 5.0));
    float box = step(0.16, pf.x) * step(pf.x, 0.84) * step(0.16, pf.y) * step(pf.y, 0.84);
    float streak = fract(y * 0.05);
    float trail = pow(1.0 - streak, 1.7);
    float head = smoothstep(0.10, 0.0, streak);
    float glyph = bit * box;
    col += acid * glyph * trail * (0.40 + uBass * 0.45);
    col += pale * glyph * head * (0.55 + uBeat * 0.9);
    col *= 0.86 + 0.14 * vnoise(uv * 36.0);

    fragColor = vec4(aces(col), 1.0);
}
