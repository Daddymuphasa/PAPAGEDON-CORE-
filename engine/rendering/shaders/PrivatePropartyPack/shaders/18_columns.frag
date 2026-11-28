#version 330 core
// PRIVATE PRO-PARTY · Columns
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

    float bands[3];
    bands[0] = uBass; bands[1] = uMid; bands[2] = uTreble;
    for (int i = 0; i < 3; i++) {
        float x = mix(-0.55, 0.55, float(i) / 2.0);
        float h = 0.15 + bands[i] * 1.1;
        float inx = step(abs(uv.x - x), 0.06);
        float iny = step(-0.7, uv.y) * step(uv.y, -0.7 + h);
        col += acid * inx * iny;
        col += pale * inx * band(uv.y - (-0.7 + h), 0.015);
    }

    fragColor = vec4(aces(col), 1.0);
}
