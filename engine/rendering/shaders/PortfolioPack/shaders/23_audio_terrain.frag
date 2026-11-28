#version 330 core
// Portfolio port of immersive3d.ts audioTerrain.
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
    vec3 fog = vec3(0.07, 0.008, 0.11);
    vec3 col = fog;
    float horizon = 0.15 + sin(uTime * 0.4) * 0.04 + uBass * 0.06;
    if (uv.y < horizon) {
        float depth = (horizon - uv.y) / (horizon + 1.0);
        float z = 1.0 / max(depth, 0.03);
        vec2 w = vec2(uv.x * z, z * 0.4 - uTime * (0.25 + uEnergy * 0.6));
        float valley = smoothstep(0.2, 1.4, abs(uv.x) * z * 0.15);
        float h = fbm(w * 1.3) * valley * (0.6 + uBass * 0.9);
        vec2 gr = abs(fract(w * 3.0) - 0.5);
        float line = smoothstep(0.08, 0.0, min(gr.x, gr.y));
        vec3 neon = mix(vec3(1.0, 0.2, 0.55), vec3(0.4, 0.2, 1.0), clamp(h, 0.0, 1.0));
        col = mix(vec3(0.03, 0.0, 0.08), neon * 0.35, h);
        col += neon * line * (0.6 + uTreble + uBeat * 0.5);
        col = mix(col, fog, smoothstep(0.2, 1.0, depth));
    }
    float sun = smoothstep(0.16 + uBass * 0.04, 0.05, length(uv - vec2(0.0, horizon + 0.22)));
    col += vec3(1.0, 0.24, 0.55) * sun;

    fragColor = vec4(aces(col), 1.0);
}
