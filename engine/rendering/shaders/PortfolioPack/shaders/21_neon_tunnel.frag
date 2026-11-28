#version 330 core
// Portfolio port of immersive3d.ts neonTunnel.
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
    vec3 col = vec3(0.008, 0.0, 0.03);
    float travel = uTime * (0.35 + uEnergy * 0.9 + uBeat * 0.35);
    vec2 path = vec2(sin(travel * 0.45) * 0.35, cos(travel * 0.37) * 0.22);
    vec2 p = uv - path * 0.25;
    for (int i = 0; i < 10; i++) {
        float fi = float(i);
        float z = fract(travel * 0.15 + fi * 0.1);
        float rad = mix(0.15, 0.95, z);
        rad *= 1.0 + uBass * 0.12;
        float hue = fract(fi * 0.17 + uTime * 0.03);
        vec3 rgb = clamp(abs(mod(hue * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
        col += rgb * band(length(p) - rad, 0.012) * (0.25 + z) * (0.6 + uTreble);
    }
    float streak = pow(abs(sin(atan(p.y, p.x) * 8.0 + travel)), 24.0);
    col += vec3(0.7, 0.4, 1.0) * streak * smoothstep(0.95, 0.2, length(p)) * (0.25 + uEnergy);

    fragColor = vec4(aces(col), 1.0);
}
