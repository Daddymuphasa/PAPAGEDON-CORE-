#version 330 core
// Portfolio port of immersive3d.ts particleGalaxy (inner 0xffc27a, outer 0x3a6bff).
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
    vec3 col = vec3(0.004, 0.004, 0.04);
    vec2 p = uv;
    float ang = uTime * (0.12 + uEnergy * 0.15);
    float cs = cos(ang), sn = sin(ang);
    p = mat2(cs, -sn, sn, cs) * p;
    float r = length(p);
    float a = atan(p.y, p.x);
    vec3 inner = vec3(1.0, 0.76, 0.48);
    vec3 outer = vec3(0.23, 0.42, 1.0);
    for (int arm = 0; arm < 4; arm++) {
        float sp = a - float(arm) * 1.5708 - r * 4.0;
        float armMask = exp(-abs(sin(sp)) * (8.0 - uBass * 2.0));
        vec3 hue = mix(inner, outer, clamp(r, 0.0, 1.0));
        col += hue * armMask * exp(-r * 0.65) * (0.35 + uBeat * 0.3);
    }
    float dust = step(0.97, hash21(floor(p * 40.0)));
    col += mix(inner, outer, r) * dust * 0.5;
    col += inner * smoothstep(0.08 + uBass * 0.05 + uBeat * 0.03, 0.0, r);

    fragColor = vec4(aces(col), 1.0);
}
