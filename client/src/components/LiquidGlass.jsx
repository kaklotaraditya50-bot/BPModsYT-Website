import { useEffect } from 'react';
import { getTier, prefersReduced } from '../fx';

/* =============================================================================
   Real Liquid Glass for the functional layer.
   ----------------------------------------------------------------------------
   liquidGL rasterises the page and refracts it through the target with a
   WebGPU/WebGL shader (chromatic aberration, bevel, specular), falling back to
   CSS on its own. Apple's rule is strict: glass belongs to floating controls
   and navigation only, never to content. So the only targets are the top
   toolbar and the phone tab bar, and both share one z-index as the library
   requires.

   Nothing is initialised when the device is on the low tier, the visitor asks
   for reduced motion, or the platform reports reduced transparency: the plain
   CSS fallback in chrome.css takes over and the page stays cheap.
   ========================================================================== */

export function useLiquidGlass(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    if (getTier() === 'low' || prefersReduced()) return undefined;
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    /* Respect the platform's reduce-transparency setting; ?glass=1 is a QA
       escape hatch so the real lens can still be inspected on request. */
    const forced = new URLSearchParams(window.location.search).get('glass') === '1';
    if (!forced && window.matchMedia('(prefers-reduced-transparency: reduce)').matches) {
      return undefined;
    }

    let lens = null;
    let cancelled = false;
    let timer = 0;

    const boot = async () => {
      if (cancelled) return;
      const targets = document.querySelectorAll('.lg-lens');
      if (!targets.length) return;

      /* Keep the snapshot texture inside GPU limits on very long pages. */
      const height = Math.max(1, document.documentElement.scrollHeight);
      const resolution = Math.max(0.6, Math.min(1.25, 8000 / height));

      let liquidGL;
      try {
        ({ default: liquidGL } = await import('liquid-gl'));
      } catch (err) {
        return; // the CSS fallback is already in place
      }
      if (cancelled) return;

      try {
        lens = liquidGL({
          target: '.lg-lens',
          snapshot: 'body',
          resolution,
          zIndex: 90,
          refraction: 0.034,
          aberration: 0.1,
          bevelDepth: 0.18,
          bevelWidth: 0.2,
          frost: 0,
          shadow: false,
          specular: true,
          reveal: 'none',
          tilt: false,
          interaction: 'fluid',
          interactionStrength: 0.35,
          interactionRadius: 0.5,
          interactionViscosity: 0.6,
          tint: 'rgba(255, 255, 255, 0.03)',
          on: {
            init() {
              /* Route changes replace #main; keep the refracted snapshot in
                 sync without tearing the lens down on every navigation. */
              try {
                liquidGL.registerDynamic?.(document.querySelector('#main'));
              } catch (_) {
                /* optional */
              }
            },
          },
        });
      } catch (err) {
        /* The CSS fallback is already in place; never break the page. */
        if (import.meta.env.DEV) console.warn('[liquidGL]', err);
      }
    };

    /* One beat for fonts, images and the first layout before the snapshot. */
    timer = window.setTimeout(boot, 450);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      try {
        if (lens && lens.destroy) lens.destroy();
      } catch (_) {
        /* already gone */
      }
    };
  }, [enabled]);
}

export default useLiquidGlass;
