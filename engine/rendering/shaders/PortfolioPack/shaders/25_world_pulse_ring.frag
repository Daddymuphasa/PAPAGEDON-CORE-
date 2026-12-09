#version 330 core
// Portfolio port of components/app/PapagedonWorld.tsx (look 0: Pulse ring).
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
    float a = atan(uv.y, uv.x);
    float pulse = 0.35 + b * 0.55;
    float ring = exp(-pow((r - pulse) / 0.05, 2.0));
    float rays = pow(abs(sin(a * 18.0 + t + uEvolutionPhase * 0.25)), 12.0) * exp(-r * 2.2);
    vec3 ringCol = mix(vec3(0.2, 0.95, 0.35), themed(uPrimaryColour, vec3(0.2, 0.95, 0.35)), 0.30);
    col += ringCol * (ring * (1.6 + uBeat * 0.4) + rays * e);
    col += vec3(0.05, 0.12, 0.08) * uTreble;

    fragColor = vec4(aces(col), 1.0);
}
