#version 330 core
// DEV3PACK · Memory Warp
// Sparse filaments on a near-black field. The PGX feedback pass keeps
// the previous frame, so these strokes are ink and the trail is the
// picture. Trail Hold, Build Zoom, and Memory Warp drive that pass.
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
const vec3 SOL_NIGHT  = vec3(0.01, 0.0, 0.025);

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

    float phase = uEvolutionPhase + sin(uTime * 0.2) * 0.02;
    float energy = clamp(uEnergy, 0.0, 1.0);

    // Domain warp. Most of the frame stays dark on purpose.
    vec2 p = uv;
    p += vec2(
        sin(p.y * 3.0 + phase * 0.7) ,
        cos(p.x * 2.4 - phase * 0.5)
    ) * (0.08 + energy * 0.10 + uBeat * 0.04);

    vec3 col = NIGHT * 0.35;

    for (int i = 0; i < 4; ++i) {
        float fi = float(i);
        float y = sin(p.x * (1.5 + fi) + phase * (0.35 + fi * 0.1) + fi) * (0.22 + uBass * 0.12);
        y += (fi - 1.5) * 0.28;
        float d = abs(p.y - y);
        float filament = exp(-d * (90.0 - uTreble * 30.0));
        vec3 hue = mix(GREEN, PURPLE, fi / 3.0);
        if (i == 3) hue = CYAN;
        col += hue * filament * (0.45 + uMid * 0.35);
    }

    // A single beat spark at the origin, small enough to trail rather than flood.
    float spark = exp(-dot(p, p) * (18.0 - uBeat * 8.0)) * uBeat;
    col += CYAN * spark * 0.8;

    float vig = smoothstep(1.35, 0.2, length(uv));
    col *= vig;
    col = aces(col * (0.75 + uIntensity * 0.2));
    fragColor = vec4(col, 1.0);
}
