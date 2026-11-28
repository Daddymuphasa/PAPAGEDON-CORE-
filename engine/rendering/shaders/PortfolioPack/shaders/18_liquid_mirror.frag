#version 330 core
// Portfolio port of sculptural-modes.js liquidMode (radial + crossing + detail waves).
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
    vec3 src = vec3(0.61, 0.73, 0.80);
    vec3 ink = mix(src, themed(uPrimaryColour, src), 0.28);
    vec3 col = vec3(0.02, 0.025, 0.028);
    vec2 p = uv * 1.4;
    float radius = length(p);
    float broad = sin(radius * 2.2 - uTime * 2.1) * (0.12 + uBass * 0.45);
    float crossing = sin(p.x * 2.6 + uTime * 1.6) * cos(p.y * 2.2 - uTime) * (0.06 + uMid * 0.22);
    float detail = sin((p.x + p.y) * 6.0 - uTime * 4.0) * uTreble * 0.15;
    float h = broad + crossing + detail;
    vec2 g = abs(fract(p * 8.0) - 0.5);
    float wire = smoothstep(0.04, 0.0, min(g.x, g.y));
    vec3 base = vec3(0.08, 0.12, 0.14) + ink * (0.25 + h);
    col = base + vec3(0.77, 0.91, 0.88) * wire * (0.11 + uEnergy * 0.16);
    col += vec3(0.4, 0.7, 0.72) * (0.12 + uBeat * 0.42) * (0.5 + 0.5 * h);

    fragColor = vec4(aces(col), 1.0);
}
