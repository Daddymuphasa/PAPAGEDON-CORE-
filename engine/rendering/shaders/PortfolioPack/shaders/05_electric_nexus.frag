#version 330 core
// Portfolio port of electric-nexus plus the electric-network surge.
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
    vec3 src = vec3(0.75, 0.9, 1.0);
    vec3 ink = mix(src, themed(uPrimaryColour, src), 0.28);
    vec3 col = vec3(0.02, 0.025, 0.028);
    vec2 p = uv * vec2(6.0, 4.2);
    vec2 id = floor(p);
    vec2 f = fract(p) - 0.5;
    float node = step(0.72, hash21(id));
    float junction = smoothstep(0.12, 0.02, length(f)) * node;
    float link = 0.0;
    if (hash21(id) > 0.55) link = band(f.y, 0.015) * step(abs(f.x), 0.48);
    if (hash21(id + 4.0) > 0.55) link = max(link, band(f.x, 0.015) * step(abs(f.y), 0.48));
    float surge = exp(-abs(fract(uEvolutionPhase * 0.35 + hash21(id)) - 0.2) * 14.0);
    col += ink * link * (0.15 + surge * (0.9 + uBeat));
    col += vec3(1.0) * junction * (0.4 + uBass * 0.8 + surge);
    col += ink * surge * link * uEnergy;

    fragColor = vec4(aces(col), 1.0);
}
