#version 330 core
// DEV3PACK · Laser Canopy
// A thin fan while the track is building. When energy crosses the drop
// the beam count fills the frame. The director prefers this shader at
// peak energy, so a drop cuts to a full canopy.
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
const vec3 SOL_NIGHT  = vec3(0.012, 0.0, 0.03);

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

    float energy = clamp(uEnergy, 0.0, 1.0);
    float canopy = smoothstep(0.40, 0.82, energy);
    float alive = mix(4.0, 22.0, canopy);
    float spread = mix(0.55, 1.55, canopy) + uBeat * 0.15;

    vec2 origin = vec2(sin(uTime * 0.15) * 0.04, 0.92);
    vec3 col = NIGHT * (1.0 - canopy * 0.35);

    for (int i = 0; i < 22; ++i) {
        float fi = float(i);
        float on = step(fi, alive);
        float n = fi / 21.0;
        float ang = mix(-spread, spread, n) + sin(uEvolutionPhase * 0.5 + fi) * 0.04 * (1.0 - canopy);
        vec2 dir = vec2(sin(ang), -cos(ang));
        vec2 rel = uv - origin;
        float along = dot(rel, dir);
        float side = abs(rel.x * dir.y - rel.y * dir.x);
        float width = mix(0.012, 0.004, canopy) + uBass * 0.004;
        float beam = exp(-side / max(width, 1e-4)) * step(0.0, along) * exp(-max(along, 0.0) * 0.15);
        vec3 hue = mix(GREEN, PURPLE, n);
        hue = mix(hue, CYAN, step(0.5, fract(n * 3.0)));
        col += hue * beam * on * (0.55 + canopy * 0.9 + uBeat * 0.45);
    }

    // Floor bounce under the canopy.
    float floorMask = smoothstep(0.05, -0.7, uv.y);
    col += GREEN * floorMask * canopy * (0.08 + uBass * 0.2);

    float haze = exp(-abs(uv.y - 0.2) * 1.5) * canopy * uMid * 0.15;
    col += CYAN * haze;

    float vig = smoothstep(1.55, 0.3, length(uv));
    col *= vig;
    col = aces(col * (0.85 + uIntensity * 0.4 + canopy * 0.25));
    fragColor = vec4(col, 1.0);
}
