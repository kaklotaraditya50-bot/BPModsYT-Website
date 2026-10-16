import React, { useEffect, useState } from 'react';

const LINES = [
  '> mount /vault ................ ok',
  '> verify content/mods.json .... ok',
  '> handshake TLS 1.3 ........... ok',
  '> decrypt payload ............. ok',
  '> sync youtube channel ........ ok',
  '> ACCESS GRANTED',
];

const TOTAL = LINES.join('').length;
const CHARS = 26; // typewriter step, in characters

const prefersReduced = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (_) {
    return false;
  }
};

/* A small terminal boot log that types itself out. Under reduced motion it
   prints the finished lines straight away — the log is content, so it must
   never be left blank. */
export default function BootLog() {
  const [step, setStep] = useState(() => (prefersReduced() ? TOTAL : 0));

  useEffect(() => {
    if (prefersReduced()) return undefined;
    let n = 0;
    const id = setInterval(() => {
      n += CHARS;
      setStep(n);
      if (n >= TOTAL) clearInterval(id);
    }, 90);
    return () => clearInterval(id);
  }, []);

  let budget = Math.min(step, TOTAL);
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
