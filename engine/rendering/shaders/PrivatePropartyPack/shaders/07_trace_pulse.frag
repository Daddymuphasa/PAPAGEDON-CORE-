#version 330 core
// PRIVATE PRO-PARTY · circuit traces pulsing on the beat.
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
    vec2 p = uv;
    for (int i = 0; i < 7; i++) {
        float fi = float(i);
        float y = mix(-0.78, 0.78, fi / 6.0);
        y += sin(p.x * (4.0 + fi) + uTime * 0.35 + fi) * 0.035;
        float trace = band(p.y - y, 0.010);
        float packet = exp(-abs(fract(p.x * 0.18 + uEvolutionPhase * 0.22 + fi * 0.13) - 0.25) * 24.0);
        col += acid * trace * (0.22 + uEnergy * 0.35);
        col += pale * trace * packet * (0.85 + uBeat * 1.2);
        vec2 via = vec2(fract(fi * 1.37) * 2.0 - 1.0, y);
        col += acid * smoothstep(0.045, 0.0, length(p - via)) * (0.35 + uBass);
    }
    col *= 0.84 + 0.16 * vnoise(uv * 40.0);
    col *= smoothstep(1.45, 0.2, length(uv));

    fragColor = vec4(aces(col), 1.0);
}
