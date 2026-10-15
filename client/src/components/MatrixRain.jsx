import React, { useEffect, useRef } from 'react';

const GLYPHS =
  '0123456789ABCDEF' +
  'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜｦﾝ' +
  '$#@%&*+=<>[]{}|/\\~^';

const COL = 15;
const SPEED = 0.5;

/* Falling-glyph backdrop. Purely decorative — it pauses itself when the tab
   is hidden and does nothing at all if the user prefers reduced motion. */
export default function MatrixRain() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = cv.getContext('2d', { alpha: true });
    if (!ctx) return;

    let raf = 0;
    let cols = 0;
    let drops = [];
    let running = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      cv.width = Math.floor(w * dpr);
      cv.height = Math.floor(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / COL);
      // stagger the column heads, but keep them close enough to the top
      // that the field reads as "already falling" rather than empty
      drops = Array.from({ length: cols }, () => Math.random() * -26);
    };

    resize();
    window.addEventListener('resize', resize);

    const frame = () => {
      if (!running) return;
      const w = window.innerWidth;
      const h = window.innerHeight;

      // erase rather than paint black — the canvas must stay transparent
      // so the page backdrop shows through between glyphs
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.085)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';

      ctx.font = `${COL}px 'JetBrains Mono', ui-monospace, monospace`;
      ctx.textBaseline = 'top';

      for (let i = 0; i < cols; i++) {
        const x = i * COL;
        const y = drops[i] * COL;
        if (y > -COL) {
          const head = Math.random() > 0.965;
          ctx.fillStyle = head ? 'rgba(220, 255, 225, 0.9)' : 'rgba(0, 255, 65, 0.75)';
          ctx.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], x, y);
        }
        if (y > h && Math.random() > 0.975) drops[i] = 0;
        else drops[i] += SPEED;
      }

      raf = requestAnimationFrame(frame);
    };

    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!running) {
        running = true;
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
  }, []);

  return <canvas ref={ref} className="matrix" aria-hidden="true" />;
}
