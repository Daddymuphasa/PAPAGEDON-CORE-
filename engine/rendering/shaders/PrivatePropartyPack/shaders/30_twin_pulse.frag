#version 330 core
// PRIVATE PRO-PARTY · Twin Pulse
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

const vec3 ACID  = vec3(0.714, 1.000, 0.235);
const vec3 PALE  = vec3(0.910, 1.000, 0.820);
const vec3 NIGHT = vec3(0.012, 0.020, 0.012);

vec3 themed(vec3 t, vec3 f) { return dot(t, t) > 1e-4 ? t : f; }
float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
}
vec3 aces(vec3 x) {
    return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
float band(float d, float w) { return smoothstep(w, 0.0, abs(d)); }

void main() {
    vec2 uv = vUV * 2.0 - 1.0;
    uv.x *= uResolution.x / max(uResolution.y, 1.0);
    vec3 acid = themed(uPrimaryColour, ACID);
    vec3 pale = themed(uAccentColour, PALE);
    vec3 col  = themed(uBackground, NIGHT);

    float p = fract(uEvolutionPhase * 0.2) * 2.0 - 1.0;
    col += acid * band(uv.x - p, 0.012) * step(abs(uv.y), 0.35);
    col += pale * band(uv.x + p, 0.012) * step(abs(uv.y), 0.35);
    col += acid * smoothstep(0.04, 0.0, length(uv - vec2(p, 0.0))) * (0.4 + uBeat);
    col += pale * smoothstep(0.04, 0.0, length(uv - vec2(-p, 0.0))) * (0.4 + uBass);

    fragColor = vec4(aces(col), 1.0);
}
