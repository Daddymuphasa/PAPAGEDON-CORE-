#version 330 core
// Portfolio port of components/app/PapagedonWorld.tsx (look 2: Deep fog).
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
    float b = uBass;
    vec3 col = vec3(0.01, 0.03, 0.02);

    float n = sin(uv.x * 8.0 + t + uEvolutionPhase * 0.2) * sin(uv.y * 7.0 - t * 0.7);
    float fog = 0.5 + 0.5 * n;
    vec3 fogCol = mix(vec3(0.08, 0.55, 0.42), themed(uSecondaryColour, vec3(0.08, 0.55, 0.42)), 0.28);
    vec3 coreCol = mix(vec3(0.9, 0.95, 0.4), themed(uAccentColour, vec3(0.9, 0.95, 0.4)), 0.28);
    col += fogCol * fog * (0.35 + uMid);
    col += coreCol * pow(max(0.0, 1.0 - length(uv)), 3.0) * (0.2 + b + uBeat * 0.2);
    col += vec3(0.05, 0.12, 0.08) * uTreble;

    fragColor = vec4(aces(col), 1.0);
}
