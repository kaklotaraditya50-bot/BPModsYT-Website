import React, { useEffect, useRef } from 'react';
import { formatCount } from '../lib';
import { getTier, isFinePointer, prefersReduced, useTier } from '../fx';

/* =============================================================================
   HeroScene — the 3D product shelf behind the headline.
   ----------------------------------------------------------------------------
   A fan of mod cards held in real perspective (a receding arc, outer cards
   pushed back and turned away), two HUD rings lying flat under them, and the
   whole stage reacting to three inputs only:

     • the pointer  → the stage rotates a few degrees, AND the card under the
                      cursor lifts out of the shelf with its tag. That is the
                      whole trick of a product shelf: one item comes forward,
                      everything else steps back, the label travels with it.
     • the scroll   → `--sp`, written once per frame by useScrollFX
     • nothing else

   The lift is written as `--on` (0 → 1) on the slot and `--act` (is anything
   lifted at all) on the stage. Both are custom properties, so CSS does the
   interpolating through a single `transition: transform` on `.scene__lift` —
   no JS runs per frame while the cursor is still, and the scroll-driven arc
   on `.scene__slot` never inherits that transition (which would smear it).

   Everything is a transform on a preserve-3d tree, so the GPU composites it
   rather than the CPU repainting it. Card count, pointer tracking, the lift
   and the idle float are all tier-gated, which is what keeps a phone on it.
   ========================================================================== */

const CARD_COUNT = (tier, wide) => {
  if (tier === 'high') return wide ? 7 : 5;
  if (tier === 'mid') return wide ? 5 : 3;
  return 3;
};

function useStageParallax(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || getTier() === 'low' || prefersReduced() || !isFinePointer()) return undefined;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let slots = null;
    let lastAct = -9;

    const paint = () => {
      raf = 0;
      el.style.setProperty('--px', tx.toFixed(3));
      el.style.setProperty('--py', ty.toFixed(3));

      /* --- which product the light is on ---------------------------------
         Map the cursor across the fan's real footprint (the outer card lands
         at ±42% of the viewport) and take the nearest column. Column 0 is
         excluded: it sits behind the headline, so nothing ever lifts over the
         copy. One write per boundary crossing, not per frame. */
      if (!slots) slots = el.querySelectorAll('.scene__slot');
      const n = slots.length;
      if (!n) return;
      const mid = (n - 1) / 2;
      const f = (tx + 1) / 2;
      const col = Math.round(((f - 0.5) / 0.42) * mid);
      const act = col !== 0 && Math.abs(col) <= mid ? col + mid : -1;

      if (act === lastAct) return;
      lastAct = act;
      el.style.setProperty('--act', act < 0 ? '0' : '1');
      for (let i = 0; i < n; i += 1) slots[i].style.setProperty('--on', i === act ? '1' : '0');
    };

    const move = (e) => {
      tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(paint);
    };

    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, [ref]);
}

export default function HeroScene({ items = [] }) {
  const tier = useTier();
  const stage = useRef(null);
  useStageParallax(stage);

  const wide = typeof window !== 'undefined' ? window.innerWidth >= 720 : true;
  const cards = items.filter((m) => m && m.thumbnail).slice(0, CARD_COUNT(tier, wide));
  const mid = (cards.length - 1) / 2;

  /* Solve the arc so the OUTERMOST card lands just inside the viewport edge,
     whatever the card count, tier or screen width. The perspective shrinks
     anything pushed back along Z, so undo that shrink first — otherwise every
     card ends up tucked behind the headline instead of flanking it. */
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const perspective = wide ? 1200 : 900;
  const recede = perspective / (perspective + 120 * mid); // scale factor at the outer card
  const targetX = Math.min(vw * 0.42, 640);
  const spread = mid > 0 ? Math.min(430, targetX / recede / mid) : 0;

  if (cards.length === 0) return null;

  return (
    <div className="scene" aria-hidden="true">
      <div className="scene__stage" ref={stage}>
        {/* flat HUD rings — they give the shelf a floor to sit above */}
        <div className="scene__ring scene__ring--a" />
        <div className="scene__ring scene__ring--b">
          <i />
        </div>

        <div className="scene__fan" style={{ '--spread': `${Math.round(spread)}px` }}>
          {cards.map((m, k) => {
            const col = k - mid;
            return (
              <div
                key={m.slug}
                className="scene__slot"
                style={{
                  '--col': col,
                  '--ax': Math.abs(col),
                  '--ry': `${-col * 16}deg`,
                  '--vis': (0.42 + Math.min(1, Math.abs(col) / 2) * 0.58).toFixed(3),
                  '--k': k,
                }}
              >
                {/* the lift layer: the only thing `--on` and `--act` touch, so
                    the scroll arc above it stays crisp frame to frame */}
                <div className="scene__lift">
                  <div className="scene__card">
                    <img src={m.thumbnail} alt="" decoding="async" />
                    <span className="scene__card-veil" />
                    <span className="scene__card-label">
                      {m.game && <i>{m.game.short || m.game.name}</i>}
                      <b>{m.name}</b>
                    </span>
                  </div>
                  {/* the shelf tag — rides up with the card, then hangs off it */}
                  <span className="scene__tag">
                    <i>{m.game ? m.game.short || m.game.name : 'project'}</i>
                    <b>{formatCount(m.downloads || 0)} DL</b>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* keeps the middle of the fan dark so the headline always wins */}
      <div className="scene__scrim" />
    </div>
  );
}
