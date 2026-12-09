#version 330 core
// Portfolio port of components/app/PapagedonWorld.tsx (look 1: Tunnel grid).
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
vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
    vec2 uv = vUV * 2.0 - 1.0;
    uv.x *= uResolution.x / max(uResolution.y, 1.0);
    float t = uTime;
    float e = uEnergy;
    float b = uBass;
    vec3 col = vec3(0.01, 0.03, 0.02);

    vec2 p = uv;
    float z = fract(t * 0.12 + b + uEvolutionPhase * 0.05);
    vec3 gridCol = mix(vec3(0.15, 0.9, 0.4), themed(uPrimaryColour, vec3(0.15, 0.9, 0.4)), 0.30);
    for (int i = 0; i < 8; i++) {
        float fi = float(i);
        vec2 q = p * (1.2 + fi * 0.18) * (0.6 + z);
        float g = min(abs(fract(q.x * 4.0) - 0.5), abs(fract(q.y * 4.0) - 0.5));
        col += gridCol * (1.0 - smoothstep(0.0, 0.04, g)) * (0.15 / (fi + 1.0)) * (0.4 + e + uBeat * 0.25);
    }
    col += vec3(0.05, 0.12, 0.08) * uTreble;

    fragColor = vec4(aces(col), 1.0);
}
