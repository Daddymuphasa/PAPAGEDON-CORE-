#version 330 core
// Portfolio port of components/app/PapagedonWorld.tsx (look 3: Bloom).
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

    float r = length(uv);
    float a = atan(uv.y, uv.x) + t * 0.4 + uEvolutionPhase * 0.15;
    float pet = abs(sin(a * 8.0));
    float flower = smoothstep(0.55 + b * 0.2, 0.1, r / (0.35 + pet * 0.35));
    vec3 bloomCol = mix(vec3(0.25, 1.0, 0.55), themed(uPrimaryColour, vec3(0.25, 1.0, 0.55)), 0.30);
    col += bloomCol * flower * (0.4 + e + uBeat * 0.25);
    col += vec3(0.05, 0.12, 0.08) * uTreble;

    fragColor = vec4(aces(col), 1.0);
}
