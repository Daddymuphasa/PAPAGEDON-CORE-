#version 330 core
// Portfolio port of gilded-reactor (packs.js shaderMode 5, wave rings, glow 0xd5ad63).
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
    vec3 src = vec3(0.835, 0.678, 0.388);
    vec3 ink = mix(src, themed(uPrimaryColour, src), 0.28);
    vec3 col = vec3(0.02, 0.025, 0.028);
    vec2 p = uv;
    float r = length(p);
    col = vec3(0.04, 0.08, 0.07);
    for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float rad = 0.18 + fi * 0.16 + uBeat * (0.02 + fi * 0.01);
        float w = band(r - rad, 0.012 + fi * 0.002);
        col += ink * w * (0.45 + uBass * 0.4);
    }
    float core = smoothstep(0.16 + uBass * 0.06, 0.0, r);
    col += vec3(1.0, 0.86, 0.55) * core * (0.35 + uBeat * 0.5);
    col += ink * exp(-r * 2.2) * (0.15 + uEnergy * 0.25);

    fragColor = vec4(aces(col), 1.0);
}
