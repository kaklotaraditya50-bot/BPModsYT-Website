import React, { useEffect, useRef } from 'react';
import { getTier, isFinePointer, prefersReduced, useTier } from '../fx';

/* =============================================================================
   LiquidAurora — the living glass backdrop.
   ----------------------------------------------------------------------------
   A fullscreen fragment shader: two layers of domain-warped fbm noise fold the
   brand spectrum (mint, violet, magenta, cyan) into slow liquid ribbons over a
   near-black green. It is the iOS-26 "ambient light" under every glass surface:
   the blur of the glass samples this, so the page colour never sits still.

   Same rules as the rest of the FX folder:
     • tiered by device (high/mid/low) and demoted by the real frame watchdog,
     • paused when the tab is hidden, one static frame under reduced motion,
     • DPR capped so a 3x phone does not shade 9x the pixels for a soft gradient.
   ========================================================================== */

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;

uniform vec2  u_res;
uniform float u_time;
uniform vec2  u_mouse;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + 11.7;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (uv - 0.5) * vec2(u_res.x / max(u_res.y, 1.0), 1.0);
  p += u_mouse * 0.10;

  float t = u_time * 0.042;

  vec2 q = vec2(
    fbm(p * 1.25 + vec2(0.0, t)),
    fbm(p * 1.25 + vec2(5.2, -t) + 3.1)
  );

  vec2 r = vec2(
    fbm(p * 1.6 + 3.0 * q + vec2(1.7, 9.2) + t * 1.35),
    fbm(p * 1.6 + 3.0 * q + vec2(8.3, 2.8) - t * 1.15)
  );

  float f = fbm(p * 1.45 + 3.2 * r);

  vec3 base    = vec3(0.953, 0.945, 0.925);
  vec3 mint    = vec3(0.086, 0.788, 0.541);
  vec3 violet  = vec3(0.435, 0.357, 0.847);
  vec3 magenta = vec3(0.788, 0.227, 0.608);
  vec3 cyan    = vec3(0.055, 0.561, 0.682);

  /* subtractive dye on porcelain: colour as a stain, never as neon light */
  vec3 col = base;
  col -= mint    * smoothstep(0.40, 1.00, f) * 0.20;
  col -= violet  * smoothstep(0.32, 0.96, q.x) * 0.12;
  col -= magenta * pow(r.x, 2.5) * 0.10;
  col -= cyan    * pow(r.y, 3.0) * 0.09;

  /* a thin caustic ribbon where the warp folds over itself */
  float ribbon = smoothstep(0.030, 0.0, abs(f - 0.56));
  col -= mix(mint, cyan, r.y) * ribbon * 0.07;

  /* soft edges: the page fades back into porcelain */
  float d = length(uv - 0.5);
  col *= 1.0 - smoothstep(0.34, 1.02, d) * 0.06;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/* Fullscreen soft gradient: resolution can be modest and still look liquid. */
const PLAN = {
  high: { scale: 0.85, maxDpr: 1.5, minFrameMs: 0 },
  mid: { scale: 0.7, maxDpr: 1.25, minFrameMs: 32 },
  low: { scale: 0.55, maxDpr: 1, minFrameMs: 42 },
};

export default function LiquidAurora() {
  const ref = useRef(null);
  const tier = useTier();

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;

    const gl = cv.getContext('webgl', {
      alpha: false,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
    /* No WebGL: the CSS gradient mesh in .bg stays visible as the fallback. */
    if (!gl) return undefined;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return undefined;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return undefined;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');

    const plan = PLAN[tier] || PLAN.mid;
    const reduced = prefersReduced();
    const trackMouse = isFinePointer() && tier !== 'low' && !reduced;

    let raf = 0;
    let running = false;
    let lastDraw = 0;
    let mx = 0;
    let my = 0;
    let tx = 0;
    let ty = 0;
    const t0 = performance.now(); // never reset — time flows across pauses

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, plan.maxDpr) * plan.scale;
      cv.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      cv.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      gl.viewport(0, 0, cv.width, cv.height);
      if (!running && reduced) draw(performance.now());
    };

    const draw = (now) => {
      if (plan.minFrameMs && now - lastDraw < plan.minFrameMs) return;
      lastDraw = now;
      gl.uniform2f(uRes, cv.width, cv.height);
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.uniform2f(uMouse, mx, my);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      /* ease the pointer so the light drifts instead of snapping */
      mx += (tx - mx) * 0.045;
      my += (ty - my) * 0.045;
      draw(now || performance.now());
    };

    const sync = () => {
      const should = !document.hidden && !reduced;
      if (should && !running) {
        running = true;
        frame(performance.now());
      } else if ((!should || reduced) && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const onPointer = (e) => {
      tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    resize();
    window.addEventListener('resize', resize);

    if (reduced) {
      draw(performance.now());
    } else {
      sync();
    }

    if (trackMouse) window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', sync);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', sync);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [tier]);

  return <canvas ref={ref} className="liquid" data-liquid-ignore aria-hidden="true" />;
}
