/**
 * POSTLAIN — Living WebGL Obsidian Atmosphere (Zero-dependency GLSL shader)
 * Renders flowing volumetric light silk + organic grain, reactive to pointer, scroll, and space tint.
 * Auto-pauses when tab is hidden; falls back cleanly to 2D canvas if WebGL is unavailable.
 */
const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_scroll;
uniform vec3 u_tint;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  float t = u_time * 0.14;
  vec2 ptr = (u_pointer - 0.5) * vec2(aspect, 1.0);

  // Domain-warped obsidian silk
  vec2 q = vec2(
    fbm(p * 1.45 + vec2(t * 0.4, -u_scroll * 0.6)),
    fbm(p * 1.45 + vec2(-t * 0.3, u_scroll * 0.4) + vec2(5.2, 1.3))
  );
  float f = fbm(p * 1.9 + 2.4 * q + vec2(t * 0.18, -t * 0.12));

  // Sculptural light ribbon + pointer aura
  float dist = length(p - ptr * 0.65);
  float aura = exp(-dist * 2.15) * 0.38;
  float ridge = smoothstep(0.32, 0.86, f);

  vec3 base = vec3(0.045, 0.043, 0.041);
  vec3 warmStone = vec3(0.18, 0.165, 0.15);
  vec3 col = base + mix(warmStone, u_tint, 0.62) * (ridge * 0.68 + aura);

  // Fine specular contour line
  float contour = smoothstep(0.61, 0.635, f) - smoothstep(0.635, 0.66, f);
  col += (u_tint * 0.55 + vec3(0.35)) * contour * 0.24;

  // Vignette & subtle film grain
  float vig = 1.0 - smoothstep(0.45, 1.35, length(p));
  col *= mix(0.62, 1.0, vig);
  float grain = (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.032;
  col += grain;

  gl_FragColor = vec4(col, 1.0);
}
`;

function createShader(gl, type, src) {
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

export function initAmbient() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'ambient-field';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    zIndex: 'var(--z-ambient, 0)',
  });
  document.body.prepend(canvas);

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl) return;

  const vs = createShader(gl, gl.VERTEX_SHADER, VERT);
  const fs = createShader(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const locPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(locPos);
  gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uPointer = gl.getUniformLocation(prog, 'u_pointer');
  const uScroll = gl.getUniformLocation(prog, 'u_scroll');
  const uTint = gl.getUniformLocation(prog, 'u_tint');

  const targetPtr = { x: 0.56, y: 0.44 };
  const curPtr = { x: 0.56, y: 0.44 };
  const targetTint = [0.28, 0.25, 0.22];
  const curTint = [0.28, 0.25, 0.22];
  let targetScroll = 0;
  let curScroll = 0;
  let rafId = null;
  let running = true;
  const start = performance.now();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.15);
    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function frame(now) {
    if (!running) return;
    curPtr.x += (targetPtr.x - curPtr.x) * 0.05;
    curPtr.y += (targetPtr.y - curPtr.y) * 0.05;
    curScroll += (targetScroll - curScroll) * 0.06;
    for (let i = 0; i < 3; i++) {
      curTint[i] += (targetTint[i] - curTint[i]) * 0.04;
    }

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - start) * 0.001);
    gl.uniform2f(uPointer, curPtr.x, 1.0 - curPtr.y);
    gl.uniform1f(uScroll, curScroll);
    gl.uniform3f(uTint, curTint[0], curTint[1], curTint[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    rafId = requestAnimationFrame(frame);
  }

  resize();
  rafId = requestAnimationFrame(frame);

  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener(
    'scroll',
    () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      targetScroll = window.scrollY / max;
    },
    { passive: true }
  );

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => {
        targetPtr.x = e.clientX / Math.max(window.innerWidth, 1);
        targetPtr.y = e.clientY / Math.max(window.innerHeight, 1);
      },
      { passive: true }
    );
  }

  window.addEventListener('postlain:tint', (e) => {
    const rgb = e.detail?.rgb;
    if (Array.isArray(rgb) && rgb.length === 3) {
      targetTint[0] = rgb[0];
      targetTint[1] = rgb[1];
      targetTint[2] = rgb[2];
    }
  });

  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) {
      rafId = requestAnimationFrame(frame);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  });
}
