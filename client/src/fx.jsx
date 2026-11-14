import React, { useEffect, useRef, useState } from 'react';

/* =============================================================================
   FX — the motion engine behind the 3D site.
   ----------------------------------------------------------------------------
   Three rules everything else in this folder obeys:

   1. TRANSFORM / OPACITY ONLY. Nothing here animates width, top, filter or
      scroll position, so every frame stays on the compositor and never
      touches layout — that is what keeps a phone at 60fps.
   2. EVERY EFFECT HAS A TIER. `high` gets the full scene, `mid` keeps the 3D
      and trims the cost, `low` keeps the 3D and drops the expensive pixels.
      The tier is written to <html data-perf> so CSS can branch on it too.
   3. THE TIER IS EARNED, NOT GUESSED. Device hints pick the starting tier,
      then a frame-time watchdog samples real scroll/render cost and demotes
      the tier if the device is actually struggling. Demotion only — an
      upgrade mid-session would just cause another hitch.
   ========================================================================== */

/* --------------------------------------------------------------- primitives */

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;

/** `?perf=high|mid|low` pins the tier — for QA shots, and for anyone who
 *  would rather choose their own mode than be measured into one. */
function pinnedTier() {
  try {
    const v = new URLSearchParams(window.location.search).get('perf');
    if (v === 'high' || v === 'mid' || v === 'low') return v;
  } catch (_) {
    /* ignore */
  }
  return null;
}

/** Device hints only — cheap, runs before the first frame is painted. */
function readTier() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return 'high';

  const pin = pinnedTier();
  if (pin) return pin;

  const nav = navigator;
  const mem = Number(nav.deviceMemory) || 8; // GB (Chrome, capped at 8)
  const cores = Number(nav.hardwareConcurrency) || 8;
  const saveData = !!(nav.connection && nav.connection.saveData);
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  if (saveData || mem <= 2 || cores <= 2) return 'low';

  if (coarse) {
    // Phones and tablets: start at mid — the watchdog demotes from there.
    if (mem <= 4 || cores <= 4) return 'low';
    return 'mid';
  }

  if (mem <= 4 || cores <= 4) return 'mid';
  return 'high';
}

let tier = null;
const subs = new Set();

function publish() {
  try {
    document.documentElement.dataset.perf = tier;
  } catch (_) {
    /* SSR / detached document — CSS just falls back to the default tier */
  }
  subs.forEach((fn) => fn(tier));
}

export function getTier() {
  if (tier === null) {
    tier = readTier();
    publish();
  }
  return tier;
}

/** Force a tier (used by the watchdog). Never upgrades. */
export function setTier(next) {
  if (next === tier) return;
  tier = next;
  publish();
}

/** Re-renders when the tier changes, so scenes can shed weight live. */
export function useTier() {
  const [value, setValue] = useState(getTier);
  useEffect(() => {
    subs.add(setValue);
    return () => {
      subs.delete(setValue);
    };
  }, []);
  return value;
}

/* ------------------------------------------------------- frame-time watchdog */

let watching = false;

/**
 * Samples real frame intervals in two short windows — once after paint, once
 * after the first scroll — and demotes the tier when the median frame takes
 * long enough to read as jank. Metadata lies (a weak Android can report 8
 * cores); the frame timer does not.
 */
export function startPerfWatch() {
  if (watching || typeof window === 'undefined') return;
  if (pinnedTier()) return; // explicitly chosen — leave it alone
  watching = true;

  let raf = 0;
  let running = false;
  let last = 0;
  let started = 0;
  let frames = [];
  let windows = 0;

  const evaluate = () => {
    if (frames.length < 30) return;
    const sorted = [...frames].sort((a, b) => a - b);
    const median = sorted[sorted.length >> 1];
    const current = getTier();

    if (median > 40) setTier('low');
    else if (median > 27 && current === 'high') setTier('mid');
    else if (median > 34 && current === 'mid') setTier('low');
  };

  const loop = (now) => {
    raf = 0;
    if (last) frames.push(now - last);
    last = now;
    if (now - started < 2400) {
      raf = requestAnimationFrame(loop);
      return;
    }
    running = false;
    evaluate();
    frames = [];
  };

  const start = () => {
    if (running || document.hidden || windows >= 3) return;
    windows += 1;
    running = true;
    last = 0;
    started = performance.now();
    frames = [];
    if (!raf) raf = requestAnimationFrame(loop);
  };

  // window 1: right after the hero has painted
  const boot = window.setTimeout(start, 900);

  // window 2: the scroll — by far the most expensive thing a page does
  let scrollTimer = 0;
  const onScroll = () => {
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      window.removeEventListener('scroll', onScroll);
      start();
    }, 420);
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  const onVis = () => {
    if (document.hidden && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      running = false;
      frames = [];
    }
  };
  document.addEventListener('visibilitychange', onVis);

  return () => {
    window.clearTimeout(boot);
    window.clearTimeout(scrollTimer);
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onVis);
    if (raf) cancelAnimationFrame(raf);
    watching = false;
  };
}

/* ------------------------------------------------------------------ reveals */

/** Fires once when `ref` scrolls into view. Degrades to "always on". */
export function useInView(ref, { once = true, margin = '0px 0px -8% 0px', threshold = 0.05 } = {}) {
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return undefined;
    }

    let done = false;
    const reveal = () => {
      if (done) return;
      done = true;
      setSeen(true);
      io.disconnect();
      window.removeEventListener('scroll', onScroll, { passive: true });
      window.removeEventListener('resize', onScroll, { passive: true });
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) reveal();
          else if (!once) setSeen(false);
        }
      },
      { rootMargin: margin, threshold }
    );
    io.observe(el);

    /* Fallback for slow frames: the observer only samples when the browser gets
       a rendering opportunity, so on a janky device a fast scroll can skip a
       section between samples and it would stay hidden forever (once=true).
       A passive scroll listener closes that gap; it unloads the moment the
       element is revealed, so the steady-state cost is zero. */
    let queued = false;
    const check = () => {
      queued = false;
      if (done) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      // mirrors rootMargin bottom -8% and threshold ~0.05
      if (r.top < vh * 0.92 && r.bottom > 0 && r.height > 0) reveal();
    };
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(check);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    check(); // already on screen at mount

    return () => {
      done = true;
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref, once, margin, threshold]);

  return seen;
}

/**
 * Scroll-in reveal with a real perspective lift: the block starts tipped away
 * from the reader and settles flat. One transition, one layer, no JS per frame.
 */
export function Reveal({
  as: Tag = 'div',
  delay = 0,
  rise = 36,
  tilt = 9,
  className = '',
  style,
  children,
  ...rest
}) {
  const ref = useRef(null);
  const seen = useInView(ref);

  return (
    <Tag
      ref={ref}
      className={`rv${seen ? ' is-in' : ''}${className ? ` ${className}` : ''}`}
      style={{
        '--rv-delay': `${delay}ms`,
        '--rv-rise': `${rise}px`,
        '--rv-tilt': `${tilt}deg`,
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* --------------------------------------------------------------------- tilt */

/**
 * Pointer-driven 3D tilt for cards. Pointer events only — no per-frame work
 * when the cursor is still, and disabled outright on coarse pointers where
 * there is nothing to follow.
 */
export function useTilt(max = 7) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || getTier() === 'low' || prefersReduced() || !isFinePointer()) return undefined;

    let raf = 0;
    let px = 0;
    let py = 0;
    let rect = null;
    let rectAt = 0;

    const paint = () => {
      raf = 0;
      el.style.transform = `perspective(950px) rotateX(${(-py * max).toFixed(2)}deg) rotateY(${(
        px * max
      ).toFixed(2)}deg) translateZ(16px)`;
      el.style.setProperty('--tilt-x', `${(px * 0.5 + 0.5) * 100}%`);
      el.style.setProperty('--tilt-y', `${(py * 0.5 + 0.5) * 100}%`);
    };

    const track = (e) => {
      const now = performance.now();
      if (!rect || now - rectAt > 250) {
        rect = el.getBoundingClientRect();
        rectAt = now;
      }
      px = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      py = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const enter = (e) => {
      rect = el.getBoundingClientRect();
      rectAt = performance.now();
      el.classList.add('is-tilt');
      track(e);
    };

    const leave = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      el.classList.remove('is-tilt');
      el.style.transform = '';
      el.style.removeProperty('--tilt-x');
      el.style.removeProperty('--tilt-y');
    };

    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', track);
    el.addEventListener('pointerleave', leave);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener('pointerenter', enter);
      el.removeEventListener('pointermove', track);
      el.removeEventListener('pointerleave', leave);
    };
  }, [max]);

  return ref;
}

/* ------------------------------------------------------------- scroll driver */

let scrollMounted = false;

/**
 * One passive listener for the whole document. Publishes 0→1 for "how far
 * through the first screen am I" as `--sp`, which every depth effect reads.
 * Nothing else is allowed to listen to scroll directly.
 */
export function useScrollFX() {
  useEffect(() => {
    if (scrollMounted) return undefined;
    scrollMounted = true;

    const root = document.documentElement;
    let raf = 0;

    const write = () => {
      raf = 0;
      const span = Math.max(1, window.innerHeight * 0.9);
      const sp = Math.min(1, Math.max(0, window.scrollY / span));
      root.style.setProperty('--sp', sp.toFixed(4));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(write);
    };

    write();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scrollMounted = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
}

export default { Reveal, useTier, getTier, useTilt, useInView, useScrollFX, startPerfWatch };

/* Set the tier (and <html data-perf>) before the first paint, so CSS never
   paints one tier and then re-paints another. */
getTier();
