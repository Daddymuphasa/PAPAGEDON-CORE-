/**
 * Verbatim WebGL visualizer from components/app/PapagedonWorld.tsx in PORTFOLIO-.
 * Supports all 4 looks: 0 = Pulse ring, 1 = Tunnel grid, 2 = Deep fog, 3 = Bloom.
 */
const VERT = `
attribute vec2 a;
void main(){ gl_Position = vec4(a,0.0,1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime, uBass, uMid, uTreble, uEnergy, uLook;
void main(){
  vec2 uv = (gl_FragCoord.xy / uRes) * 2.0 - 1.0;
  uv.x *= uRes.x / max(uRes.y, 1.0);
  float t = uTime;
  float e = uEnergy;
  float b = uBass;
  vec3 col = vec3(0.01, 0.03, 0.02);
  float look = floor(uLook + 0.5);

  if (look < 0.5) {
    float r = length(uv);
    float a = atan(uv.y, uv.x);
    float pulse = 0.35 + b * 0.55;
    float ring = exp(-pow((r - pulse) / 0.05, 2.0));
    float rays = pow(abs(sin(a * 18.0 + t)), 12.0) * exp(-r * 2.2);
    col += vec3(0.2, 0.95, 0.35) * (ring * 1.6 + rays * e);
  } else if (look < 1.5) {
    vec2 p = uv;
    float z = fract(t * 0.12 + b);
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      vec2 q = p * (1.2 + fi * 0.18) * (0.6 + z);
      float g = min(abs(fract(q.x * 4.0) - 0.5), abs(fract(q.y * 4.0) - 0.5));
      col += vec3(0.15, 0.9, 0.4) * (1.0 - smoothstep(0.0, 0.04, g)) * (0.15 / (fi + 1.0)) * (0.4 + e);
    }
  } else if (look < 2.5) {
    float n = sin(uv.x * 8.0 + t) * sin(uv.y * 7.0 - t * 0.7);
    float fog = 0.5 + 0.5 * n;
    col += vec3(0.08, 0.55, 0.42) * fog * (0.35 + uMid);
    col += vec3(0.9, 0.95, 0.4) * pow(max(0.0, 1.0 - length(uv)), 3.0) * (0.2 + b);
  } else {
    float r = length(uv);
    float a = atan(uv.y, uv.x) + t * 0.4;
    float pet = abs(sin(a * 8.0));
    float flower = smoothstep(0.55 + b * 0.2, 0.1, r / (0.35 + pet * 0.35));
    col += vec3(0.25, 1.0, 0.55) * flower * (0.4 + e);
  }

  col += vec3(0.05, 0.12, 0.08) * uTreble;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function createWorldVisualizer(canvas) {
  const gl = canvas.getContext("webgl");
  if (!gl) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const locA = gl.getAttribLocation(prog, "a");
  const uRes = gl.getUniformLocation(prog, "uRes");
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uBass = gl.getUniformLocation(prog, "uBass");
  const uMid = gl.getUniformLocation(prog, "uMid");
  const uTreble = gl.getUniformLocation(prog, "uTreble");
  const uEnergy = gl.getUniformLocation(prog, "uEnergy");
  const uLook = gl.getUniformLocation(prog, "uLook");

  let currentLook = 0;
  const t0 = performance.now();

  function setLook(look) {
    currentLook = look;
  }

  function render(s) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor((canvas.clientWidth || window.innerWidth) * dpr);
    const h = Math.floor((canvas.clientHeight || window.innerHeight) * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(locA);
    gl.vertexAttribPointer(locA, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(uRes, w, h);
    gl.uniform1f(uTime, (performance.now() - t0) / 1000);
    gl.uniform1f(uBass, s.bass);
    gl.uniform1f(uMid, s.mid);
    gl.uniform1f(uTreble, s.treble);
    gl.uniform1f(uEnergy, s.energy);
    gl.uniform1f(uLook, currentLook);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function dispose() {
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  }

  return { setLook, render, dispose };
}
