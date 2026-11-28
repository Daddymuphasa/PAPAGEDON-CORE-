#version 330 core
// Portfolio port of sculptural-modes.js pulsarMode.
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
    vec3 src = vec3(0.965, 0.820, 0.498);
    vec3 ink = mix(src, themed(uPrimaryColour, src), 0.28);
    vec3 col = vec3(0.02, 0.025, 0.028);
    col = vec3(0.03, 0.02, 0.015);
    float r = length(uv);
    float core = smoothstep(0.16 + uBass * 0.05 + uBeat * 0.03, 0.05, r);
    col += vec3(1.0, 0.85, 0.6) * core * (0.6 + uBass);
    col += ink * core;
    float radii[3];
    radii[0] = 0.28; radii[1] = 0.42; radii[2] = 0.58;
    for (int i = 0; i < 3; i++) {
        float rad = radii[i] * (1.0 + uBeat * (0.05 + float(i) * 0.04));
        col += (i == 1 ? vec3(0.56, 0.79, 0.76) : ink) * band(r - rad, 0.008);
    }
    float a = atan(uv.y, uv.x);
    float ray = pow(abs(sin(a * 32.0 - uTime * 2.2)), 18.0);
    float reach = 0.22 + uTreble * 0.45 + uBeat * 0.2;
    col += ink * ray * smoothstep(reach + 0.15, reach, r) * step(0.12, r);

    fragColor = vec4(aces(col), 1.0);
}
