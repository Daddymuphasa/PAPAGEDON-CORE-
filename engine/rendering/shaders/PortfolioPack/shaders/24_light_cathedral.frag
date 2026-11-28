#version 330 core
// Portfolio port of immersive3d.ts lightCathedral.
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
    vec3 col = vec3(0.016, 0.012, 0.024);
    float floorY = -0.55;
    col += vec3(0.08, 0.07, 0.09) * smoothstep(0.0, -0.2, uv.y - floorY) * 0.3;
    for (int i = 0; i < 8; i++) {
        float fi = float(i);
        float z = fract(uTime * (0.04 + uEnergy * 0.05) + fi * 0.12);
        float x = 0.55 * (0.35 + z);
        float h1 = band(abs(uv.x) - x, 0.03 * (1.0 - z * 0.5));
        float span = step(floorY, uv.y) * step(uv.y, floorY + 0.9 * (0.4 + z));
        col += vec3(0.22, 0.18, 0.24) * h1 * span;
        float shaftX = (fi - floor(fi / 2.0) * 2.0 == 0.0 ? -1.0 : 1.0) * (0.15 + z * 0.2);
        vec2 s = uv - vec2(shaftX, 0.15);
        float shaft = exp(-abs(s.x + s.y * 0.25) * (10.0 - uMid * 4.0)) * smoothstep(-0.2, 0.6, uv.y);
        vec3 warm = vec3(1.0, 0.84, 0.63);
        col += warm * shaft * (0.25 + uMid * 0.35 + uBeat * 0.25);
    }
    vec2 rose = uv - vec2(0.0, 0.55);
    float rr = length(rose);
    col += vec3(1.0, 0.42, 0.84) * band(rr - 0.12, 0.01) * (0.5 + uBass * 0.4);
    col += vec3(1.0, 0.9, 0.75) * step(0.985, hash21(floor(uv * 30.0))) * 0.4;

    fragColor = vec4(aces(col), 1.0);
}
