#version 330 core
// PRIVATE PRO-PARTY · wireframe globe grid.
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
float hash11(float n) { return fract(sin(n) * 43758.5453); }
float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
               mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
    float a = 0.5, s = 0.0;
    for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; }
    return s;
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
    vec3 ro = vec3(0.0, 0.04, 2.60);
    vec3 rd = normalize(vec3(uv, -1.65));
    float ang = uTime * 0.17 + uEvolutionPhase * 0.04;
    float cs = cos(ang), sn = sin(ang);
    ro.xz = mat2(cs, -sn, sn, cs) * ro.xz;
    rd.xz = mat2(cs, -sn, sn, cs) * rd.xz;
    float rad = 0.95 + uBass * 0.12 + uBeat * 0.05;
    float b = dot(ro, rd);
    float c0 = dot(ro, ro) - rad * rad;
    float disc = b * b - c0;
    if (disc > 0.0) {
        vec3 p = ro + rd * (-b - sqrt(disc));
        vec3 n = normalize(p);
        float lat = asin(clamp(n.y, -1.0, 1.0));
        float lon = atan(n.z, n.x);
        float latL = abs(fract(lat * 7.0 / 3.14159 + 0.5) - 0.5);
        float lonL = abs(fract(lon * 12.0 / 6.28318) - 0.5);
        float wire = smoothstep(0.04, 0.0, min(latL, lonL));
        float limb = pow(clamp(1.0 - abs(dot(n, -rd)), 0.0, 1.0), 1.5);
        col += acid * (wire * (0.65 + uEnergy) + limb * 0.40);
        col += pale * wire * (0.15 + uTreble * 0.55);
        col += acid * exp(-abs(lat) * 1.6) * uBass * 0.30;
    }
    col += acid * band(length(uv) - 0.62, 0.03) * (0.10 + uBeat * 0.40);
    col *= 0.78 + 0.22 * vnoise(uv * 48.0);
    col *= smoothstep(1.60, 0.25, length(uv));

    fragColor = vec4(aces(col), 1.0);
}
