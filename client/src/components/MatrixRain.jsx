import React, { useEffect, useRef } from 'react';
import { useTier } from '../fx';

const GLYPHS =
  '0123456789ABCDEF' +
  'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜｦﾝ' +
  '$#@%&*+=<>[]{}|/\\~^';

/* real source lines, so the backdrop reads as an operator's console
   rather than pure decoration */
const CODE_LINES = [
  'const { data } = await fetch("/content/mods.json");',
  'git push origin main',
  'vercel --prod --yes',
  'ssh root@ogbaazigar "~/vault/mount.sh"',
  'openssl s_client -connect ogbaazigar.store:443',
  'npm run validate && npm run sync',
  'export PATH="/usr/local/bin:$PATH"',
  'for m in $(ls mods/*.zip); do sha256sum "$m"; done',
  'curl -s https://api.github.com/repos/OG-BAAZIGAR/vault',
  'chmod +x ./scripts/prebuild.sh',
  'grep -r "featured" content/mods.json',
  'kill -9 $(pgrep -f worker)',
];

const COL = 15;
const GLYPH_SPEED = 0.5;
const CODE_SPEED = 0.32;
const RADAR_R = 108;

/* A fullscreen per-frame canvas is the most expensive thing this page runs,
   so it is the first thing to be metered: `high` runs native-ish at 60fps,
   `mid` at 1.25x / 30fps, `low` at 1x / 25fps with the rotating radar sweep
   dropped (the sweep is a conic gradient re-rasterised every frame). */
const PLAN = {
  high: { maxDpr: 2, minFrameMs: 0, radar: true },
  mid: { maxDpr: 1.25, minFrameMs: 32, radar: true },
  low: { maxDpr: 1, minFrameMs: 40, radar: false },
};

/* Falling-glyph backdrop. Purely decorative — it pauses itself when the tab
   is hidden and settles to a single static frame if the user prefers
   reduced motion, so the art is still there, just not moving. */
export default function MatrixRain() {
  const ref = useRef(null);
  const tier = useTier();

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;

    const ctx = cv.getContext('2d', { alpha: true });
    if (!ctx) return;

    const plan = PLAN[tier] || PLAN.mid;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let cols = 0;
    let drops = [];
    let codes = [];
    let t0 = performance.now();
    let lastDraw = 0;
    let running = true;

    const rand = (a, b) => a + Math.random() * (b - a);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, plan.maxDpr);
      const w = window.innerWidth;
      const h = window.innerHeight;
      cv.width = Math.floor(w * dpr);
      cv.height = Math.floor(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / COL);
      // stagger the column heads, but keep them close enough to the top that
      // the field reads as "already falling" rather than empty
      drops = Array.from({ length: cols }, () => Math.random() * -26);
    };

    resize();
    window.addEventListener('resize', resize);

    /* ---------------------------------------------------------------- draw */

    const drawGlyphs = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.font = `${COL}px 'JetBrains Mono', ui-monospace, monospace`;
      ctx.textBaseline = 'top';

      for (let i = 0; i < cols; i++) {
        const x = i * COL;
        const y = drops[i] * COL;
        if (y > -COL) {
          const head = Math.random() > 0.965;
          ctx.fillStyle = head ? 'rgba(220, 255, 225, 0.9)' : 'rgba(0, 255, 65, 0.72)';
          ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], x, y);
        }
      }
    };

    const stepGlyphs = () => {
      const h = window.innerHeight;
      for (let i = 0; i < cols; i++) {
        if (drops[i] * COL > h && Math.random() > 0.975) drops[i] = 0;
        else drops[i] += GLYPH_SPEED;
      }
    };

    const drawCodes = () => {
      ctx.font = `${COL - 1}px 'JetBrains Mono', ui-monospace, monospace`;
      ctx.textBaseline = 'top';
      for (const c of codes) {
        const y = c.y * COL;
        if (y < -COL || y > window.innerHeight) continue;
        const fade = y > window.innerHeight * 0.75 ? 0.08 : 0.16;
        ctx.fillStyle = `rgba(0, 255, 65, ${fade})`;
        ctx.fillText(c.text, c.x, y);
      }
    };

    const stepCodes = () => {
      for (const c of codes) c.y += CODE_SPEED;
      codes = codes.filter((c) => c.y * COL < window.innerHeight + COL);
      // keep a few in flight so the field reads as source, not as noise
      if (codes.length < 4 && Math.random() > 0.94) {
        const col = Math.floor(rand(0, Math.max(1, cols - 34)));
        codes.push({ x: col * COL, y: rand(-14, -2), text: CODE_LINES[(Math.random() * CODE_LINES.length) | 0] });
      }
    };

    const drawRadar = (angle) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      /* phones: shrink and dim it so it never sits on top of the stat grid */
      const small = w < 760;
      const r = small ? RADAR_R * 0.6 : RADAR_R;
      const cx = w - r - (small ? 8 : 26);
      const cy = h - r - (small ? 8 : 26);

      ctx.save();
      ctx.globalAlpha = small ? 0.5 : 1;
      ctx.lineWidth = 1;
      for (const k of [1, 0.66, 0.33]) {
        ctx.strokeStyle = 'rgba(0, 255, 65, 0.13)';
        ctx.beginPath();
        ctx.arc(cx, cy, r * k, 0, Math.PI * 2);
        ctx.stroke();
      }
      // range rings + crosshair
      ctx.strokeStyle = 'rgba(0, 255, 65, 0.1)';
      ctx.beginPath();
      ctx.moveTo(cx - r, cy);
      ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx, cy + r);
      ctx.stroke();

      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, -0.52, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(0, 255, 65, 0.075)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 255, 65, 0.4)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r, 0);
      ctx.stroke();
      ctx.restore();
    };

    /* ------------------------------------------------------------ reduced
       Freeze a full-density field rather than a near-empty one, so reduced
       motion still looks like the site it is supposed to be. */
    if (reduced) {
      const h = window.innerHeight;
      ctx.font = `${COL}px 'JetBrains Mono', ui-monospace, monospace`;
      ctx.textBaseline = 'top';
      for (let i = 0; i < cols; i++) {
        const x = i * COL;
        const top = rand(-4, h / COL);
        const len = 5 + ((Math.random() * 9) | 0);
        for (let k = 0; k < len; k++) {
          const y = (top - k) * COL;
          if (y < -COL || y > h) continue;
          if (k === 0) ctx.fillStyle = 'rgba(220, 255, 225, 0.9)';
          else ctx.fillStyle = `rgba(0, 255, 65, ${0.12 + (1 - k / len) * 0.46})`;
          ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], x, y);
        }
      }

      codes = Array.from({ length: 5 }, () => ({
        x: Math.floor(rand(0, Math.max(1, cols - 34))) * COL,
        y: rand(0, h / COL - 2),
        text: CODE_LINES[(Math.random() * CODE_LINES.length) | 0],
      }));
      drawCodes();
      drawRadar(2.1);
      return () => window.removeEventListener('resize', resize);
    }

    /* -------------------------------------------------------------- animate */

    const frame = (now) => {
      if (!running) return;
      raf = requestAnimationFrame(frame);

      const t = now || performance.now();
      if (plan.minFrameMs && t - lastDraw < plan.minFrameMs) return;
      lastDraw = t;

      const elapsed = t - t0;
      const w = window.innerWidth;
      const h = window.innerHeight;

      // erase rather than paint black — the canvas must stay transparent so
      // the page backdrop shows through between glyphs. Decay is matched to
      // the frame budget so a 25fps tier leaves the same trail as a 60fps one
      const fade = plan.minFrameMs ? 1 - Math.pow(1 - 0.085, 1 + plan.minFrameMs / 16) : 0.085;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = `rgba(0, 0, 0, ${fade.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';

      drawGlyphs();
      stepGlyphs();
      drawCodes();
      stepCodes();
      if (plan.radar) drawRadar(elapsed * 0.0011);
    };

    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
        t0 = performance.now();
        frame();
      }
    };

    frame();
    document.addEventListener('visibilitychange', onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [tier]);

  return <canvas ref={ref} className="matrix" aria-hidden="true" />;
}
