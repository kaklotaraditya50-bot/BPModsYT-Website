import React from 'react';

/* Pure-CSS CGI props for the hero: a HUD radar, a rotating wireframe cube
   and a targeting reticle. All decorative, all paused under reduced motion
   (the media query in styles.css turns their animations off). */
export default function HeroCgi() {
  return (
    <div className="hero__cgi" aria-hidden="true">
      <div className="radar">
        <span className="radar__ring radar__ring--1" />
        <span className="radar__ring radar__ring--2" />
        <span className="radar__ring radar__ring--3" />
        <span className="radar__cross" />
        <span className="radar__sweep" />
        <i className="radar__blip radar__blip--1" />
        <i className="radar__blip radar__blip--2" />
        <i className="radar__blip radar__blip--3" />
      </div>

      <div className="cube">
        <span className="cube__f cube__f--front" />
        <span className="cube__f cube__f--back" />
        <span className="cube__f cube__f--right" />
        <span className="cube__f cube__f--left" />
        <span className="cube__f cube__f--top" />
        <span className="cube__f cube__f--bottom" />
      </div>

      <svg className="reticle" viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="1" opacity=".28" />
        <circle
          className="reticle__ring"
          cx="60"
          cy="60"
          r="42"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeDasharray="10 8"
          opacity=".7"
        />
        <circle cx="60" cy="60" r="15" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
        <path d="M60 6v26M60 88v26M6 60h26M88 60h26" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
        <path
          d="M20 20h14M20 20v14M100 20H86M100 20v14M20 100h14M20 100V86M100 100H86M100 100V86"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="square"
          opacity=".8"
        />
        <circle cx="60" cy="60" r="2.5" fill="currentColor" />
      </svg>
    </div>
  );
}
