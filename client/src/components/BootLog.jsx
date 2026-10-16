import React, { useEffect, useState } from 'react';

const LINES = [
  '> mount /vault ................ ok',
  '> verify content/mods.json .... ok',
  '> handshake TLS 1.3 ........... ok',
  '> decrypt payload ............. ok',
  '> sync youtube channel ........ ok',
  '> ACCESS GRANTED',
];

const CHARS = 26; // typewriter step, in characters

/* A small terminal boot log that types itself out. Decorative only — under
   reduced motion it just prints the finished lines with no animation. */
export default function BootLog() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let n = 0;
    const total = LINES.join('').length + LINES.length;
    const id = setInterval(() => {
      n += CHARS;
      setStep(n);
      if (n >= total) clearInterval(id);
    }, 90);
    return () => clearInterval(id);
  }, []);

  let budget = step;
  const shown = [];
  for (const line of LINES) {
    if (budget <= 0) break;
    shown.push(line.slice(0, Math.min(line.length, budget)));
    budget -= line.length;
  }

  const done = budget <= 0 && shown.length === LINES.length;

  return (
    <div className="bootlog" aria-hidden="true">
      {shown.map((l, i) => (
        <span key={i} className={l.startsWith('> ACCESS') ? 'bootlog__line bootlog__line--granted' : 'bootlog__line'}>
          {l}
          {i === shown.length - 1 && !done && <i className="bootlog__caret" />}
        </span>
      ))}
    </div>
  );
}
