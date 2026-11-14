import React, { useEffect, useRef } from 'react';
import { useTier } from '../fx';

/* Hand-written WebGL "cyber horizon" for the hero.
   No three.js — the whole shader is a few dozen lines and keeps the bundle
   where it is. Renders nothing at all if WebGL is unavailable.

   Cost is tiered, because a fullscreen shader is exactly the sort of thing
   that eats a phone: `high` runs native resolution at 60, `mid` caps at 1.25x
   and 30fps, `low` renders at 0.7x scale and 20fps. Every tier also stops
   drawing entirely when the hero scrolls out of view or the tab hides —
   nobody is looking at it then. */

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision mediump float;
uniform vec2  u_res;
uniform float u_time;

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float horizon = 0.56;

  // sky — a faint vertical lift so the horizon reads as a light source
  float sky = smoothstep(horizon, 1.0, uv.y) * 0.05;
  vec3 col = vec3(0.0, 1.0, 0.255) * sky;
  float alpha = sky;

  // the horizon itself
  float hz = exp(-abs(uv.y - horizon) * 70.0) * 0.6;
  col += vec3(0.0, 1.0, 0.255) * hz;
  alpha = max(alpha, hz);

  // floor grid, receding toward the vanishing point
  float d = horizon - uv.y;
  if (d > 0.0015) {
    float depth  = 0.075 / d;
    float aspect = u_res.x / max(u_res.y, 1.0);
    float x = (uv.x - 0.5) * aspect * depth;
    float z = depth + u_time * 0.30;

    float gx = abs(fract(x) - 0.5);
    float gz = abs(fract(z) - 0.5);
    float w  = clamp(depth * 0.016, 0.004, 0.10);

    float lx = 1.0 - smoothstep(0.0, w, gx);
    float lz = 1.0 - smoothstep(0.0, w * 0.55, gz);
    float grid = max(lx, lz);

    // dense near the horizon would alias, so wash it out; also pull the
    // very bottom back into the page
    float nearHz  = smoothstep(0.0, 0.05, d);
    float toFloor = 1.0 - smoothstep(0.30, 0.62, d);
    float g = grid * nearHz * toFloor * 0.9;

    col += vec3(0.0, 1.0, 0.255) * g;
    alpha = max(alpha, g);
  }

  gl_FragColor = vec4(col * alpha, alpha);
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

/** Resolution + frame budget for a tier. */
const PLAN = {
  high: { scale: 1, maxDpr: 2, minFrameMs: 0 },
  mid: { scale: 1, maxDpr: 1.25, minFrameMs: 32 },
  low: { scale: 0.7, maxDpr: 1, minFrameMs: 48 },
};

export default function HeroGrid() {
  const ref = useRef(null);
  const tier = useTier();

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;

    const gl = cv.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
      powerPreference: 'low-power',
    });
    if (!gl) return undefined; // no WebGL — leave the canvas blank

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

    const plan = PLAN[tier] || PLAN.mid;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let running = false;
    let inView = true;
    let lastDraw = 0;
    const t0 = performance.now(); // never reset — time flows across pauses

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, plan.maxDpr) * plan.scale;
      const w = cv.clientWidth || window.innerWidth;
      const h = cv.clientHeight || window.innerHeight;
      cv.width = Math.max(1, Math.floor(w * dpr));
      cv.height = Math.max(1, Math.floor(h * dpr));
      gl.viewport(0, 0, cv.width, cv.height);
    };

    const draw = (now) => {
      if (plan.minFrameMs && now - lastDraw < plan.minFrameMs) return;
      lastDraw = now;
      gl.uniform2f(uRes, cv.width, cv.height);
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      draw(now || performance.now());
    };

    /* runs only when the hero is on screen AND the tab is showing */
    const sync = () => {
      const should = inView && !document.hidden && !reduced;
      if (should && !running) {
        running = true;
        frame(performance.now());
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (reduced) draw(performance.now());
    else sync();

    document.addEventListener('visibilitychange', sync);

    let io;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          sync();
        },
        { rootMargin: '160px' }
      );
      io.observe(cv);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      if (io) io.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', sync);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [tier]);

  return <canvas ref={ref} className="hero__grid" aria-hidden="true" />;
}
