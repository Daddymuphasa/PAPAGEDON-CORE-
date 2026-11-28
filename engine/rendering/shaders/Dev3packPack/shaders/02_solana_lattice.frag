#version 330 core
// DEV3PACK · Solana Lattice
// The lattice steps with uEvolutionPhase. In this section the runtime
// advances that phase by one unit per beat, so the grid locks to BPM
// instead of drifting on wall-clock time.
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

vec3  themed(vec3 t, vec3 f) { return dot(t, t) > 1e-4 ? t : f; }
float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
}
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

    float phase = fract(uEvolutionPhase);
    float tick = exp(-phase * 8.0);

    float cells = mix(6.0, 11.0, clamp(uEnergy, 0.0, 1.0));
    vec2 g = uv * cells;
    // One cell of travel per beat. No uTime term on the structure.
    g.x += uEvolutionPhase;
    g.y += uEvolutionPhase * 0.5;
    vec2 cell = floor(g);
    vec2 f = abs(fract(g) - 0.5);
    float line = min(f.x, f.y);
    float wire = smoothstep(0.035 + uBass * 0.02, 0.0, line);

    float id = hash21(cell);
    vec3 hue = mix(GREEN, PURPLE, step(0.5, id));
    hue = mix(hue, CYAN, step(0.86, id));

    float node = exp(-dot(fract(g) - 0.5, fract(g) - 0.5) * (80.0 - tick * 40.0));
    float pulse = 0.45 + tick * (0.9 + uBeat) + uTreble * 0.25;

    vec3 col = NIGHT;
    col += hue * wire * pulse;
    col += CYAN * node * (0.35 + tick + uMid * 0.4);

    // Diagonal braces that also step with the beat phase.
    float brace = abs(fract(g.x + g.y) - 0.5);
    col += PURPLE * smoothstep(0.03, 0.0, brace) * wire * 0.35;

    // A slow shimmer only, so the lock stays readable.
    col += hue * wire * (0.04 * sin(uTime * 0.7 + id * 6.0));

    float vig = smoothstep(1.4, 0.2, length(uv));
    col *= vig;
    col = aces(col * (0.9 + uIntensity * 0.3));
    fragColor = vec4(col, 1.0);
}
