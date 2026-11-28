#version 330 core
// DEV3PACK · Proof Ring
// Concentric seal rings and tick marks. Each beat (one unit of
// uEvolutionPhase) pushes a new ring outward.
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

const vec3 SOL_GREEN  = vec3(0.078, 0.945, 0.584);
const vec3 SOL_PURPLE = vec3(0.600, 0.271, 1.000);
const vec3 SOL_CYAN   = vec3(0.502, 0.925, 1.000);
const vec3 SOL_NIGHT  = vec3(0.027, 0.004, 0.059);
const float TAU = 6.28318530718;

vec3 themed(vec3 t, vec3 f) { return dot(t, t) > 1e-4 ? t : f; }
vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
    vec2 uv = vUV * 2.0 - 1.0;
    uv.x *= uResolution.x / max(uResolution.y, 1.0);

    vec3 GREEN  = themed(uPrimaryColour, SOL_GREEN);
    vec3 PURPLE = themed(uSecondaryColour, SOL_PURPLE);
    vec3 CYAN   = themed(uAccentColour, SOL_CYAN);
    vec3 NIGHT  = themed(uBackground, SOL_NIGHT);

    float r = length(uv);
    float ang = atan(uv.y, uv.x);
    float phase = fract(uEvolutionPhase);
    float shimmer = 0.5 + 0.5 * sin(uTime * 0.4);
    float energy = clamp(uEnergy, 0.0, 1.0);

    vec3 col = NIGHT;
    col += PURPLE * exp(-r * r * 2.2) * (0.22 + energy * 0.35) * (0.85 + shimmer * 0.15);

    for (int i = 0; i < 6; ++i) {
        float fi = float(i);
        float age = fract(phase + fi / 6.0);
        float radius = age * (1.15 + uBass * 0.25);
        float ring = exp(-abs(r - radius) * (55.0 - uBeat * 25.0));
        float fade = (1.0 - age);
        vec3 hue = mix(GREEN, CYAN, fi / 5.0);
        col += hue * ring * fade * (0.55 + energy * 0.6);
    }

    // Tick marks around the seal, one brighter wedge per beat.
    float ticks = sin(ang * 24.0);
    float tickMask = smoothstep(0.82, 0.97, ticks);
    float band = smoothstep(0.28, 0.34, r) * smoothstep(0.52, 0.44, r);
    float wedge = smoothstep(0.15, 0.0, abs(ang - (phase * TAU - 3.1416)));
    col += GREEN * tickMask * band * (0.35 + uTreble * 0.4);
    col += CYAN * wedge * band * (0.4 + uBeat);

    // Inner hex-ish stamp.
    float stamp = abs(fract(ang / TAU * 6.0) - 0.5);
    float hex = smoothstep(0.08, 0.0, abs(r - 0.16)) * smoothstep(0.2, 0.05, stamp);
    col += PURPLE * hex * (0.5 + uMid);

    float vig = smoothstep(1.35, 0.15, r);
    col *= vig;
    col = aces(col * (0.9 + uIntensity * 0.25));
    fragColor = vec4(col, 1.0);
}
