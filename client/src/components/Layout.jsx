import React, { useEffect, useRef, useState } from 'react';
import { Link, useRouter } from '../router';
import { site, stats } from '../data';
import { toast } from '../store';
import { Icon, Button } from './ui';
import BootLog from './BootLog';
import { useLiquidGlass } from './LiquidGlass';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/mods', label: 'Store', icon: 'grid' },
  { to: '/portfolio', label: 'Portfolio', icon: 'layers' },
  { to: '/search', label: 'Search', icon: 'search' },
  { to: '/support', label: 'Support', icon: 'heart' },
];

function isActive(path, to) {
  if (to === '/') return path === '/';
  if (to === '/mods') return path === '/mods' || path.startsWith('/mod/');
  if (to === '/search') return path === '/search';
  if (to === '/portfolio') return path === '/portfolio';
  return path === to || path.startsWith(`${to}/`);
}

/** Renders the phone tab bar only when it can actually be seen, so the glass
 *  engine never initialises a zero-size lens on desktop. */
function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

export function Brand({ style }) {
  const label = site.name || 'OG BAAZIGAR';
  return (
    <Link to="/" className="brand" style={style} aria-label={`${label} home`}>
      <span className="brand__mark">
        <svg className="brand__ring" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
          <circle cx="24" cy="24" r="20.5" stroke="currentColor" strokeWidth="1.6" strokeDasharray="5 7" />
        </svg>
        <i className="brand__scan" aria-hidden="true" />
        <b className="brand__mark-text">OG</b>
      </span>
      <span className="brand__text">
        OG <span>BAAZIGAR</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const compact = useMediaQuery('(max-width: 900px)');

  useLiquidGlass();

  /* --- liquid tab indicator ------------------------------------------------
     One glass pill slides between tabs with a spring; a sheen crosses it on
     every switch, and the width follows the destination label. Measured from
     the real DOM so it stays exact when labels change or the bar resizes. */
  const tabRow = useRef(null);
  const activeTab = Math.max(0, NAV_LINKS.findIndex((l) => isActive(path, l.to)));
  const [pill, setPill] = useState({ x: 0, w: 0, moving: false });

  useEffect(() => {
    if (!compact) return undefined;
    const row = tabRow.current;
    if (!row) return undefined;
    const el = row.querySelectorAll('.tabbar__item')[activeTab];
    if (!el) return undefined;
    setPill({ x: el.offsetLeft, w: el.offsetWidth, moving: true });
    const t = window.setTimeout(() => setPill((p) => ({ ...p, moving: false })), 640);
    return () => window.clearTimeout(t);
  }, [activeTab, compact]);

  useEffect(() => {
    if (!compact) return undefined;
    const onResize = () => setPill((p) => ({ ...p, moving: false }));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [compact]);

  useEffect(() => {
    setOpen(false);
    /* Route changes swap #main's subtree. Re-register it so the lens keeps
       sampling the real, current background instead of a stale snapshot. */
    if (window.liquidGL && window.liquidGL.registerDynamic) {
      window.liquidGL.registerDynamic(document.querySelector('#main'));
    }
  }, [path]);

  return (
    <>
      <header className="nav">
        <div className="container">
          <div className="nav__inner lg-lens">
            <div className="nav__content">
              <Brand />

              <nav className="nav__links" aria-label="Primary">
                {NAV_LINKS.map((l) => (
                  <Link key={l.to} to={l.to} className={`nav__link ${isActive(path, l.to) ? 'is-active' : ''}`}>
                    <Icon name={l.icon} size={16} />
                    {l.label}
                  </Link>
                ))}
              </nav>

              <div className="nav__actions">
                <span className="nav__status" aria-hidden="true">
                  <i /> Live catalogue
                </span>
                <a
                  className="btn btn--primary btn--sm"
                  href={site.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="youtube" size={15} /> Subscribe
                </a>
                <Button
                  className="nav__burger"
                  variant="ghost"
                  size="icon"
                  aria-label="Menu"
                  onClick={() => setOpen((v) => !v)}
                  icon={open ? 'x' : 'menu'}
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      {open && (
        <div className="drawer">
          <div className="stack" style={{ gap: 4 }}>
            {NAV_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className={`nav__link ${isActive(path, l.to) ? 'is-active' : ''}`}>
                <Icon name={l.icon} size={17} />
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* iOS-style floating glass tab bar — the mobile/landscape primary nav */}
      {compact && (
        <nav className="tabbar lg-lens" aria-label="Sections">
          <div className="tabbar__content" ref={tabRow}>
            <span
              className={`tabbar__indicator ${pill.moving ? 'is-moving' : ''}`}
              style={{ width: pill.w, transform: `translate3d(${pill.x}px, 0, 0)` }}
              aria-hidden="true"
            />
            {NAV_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`tabbar__item ${isActive(path, l.to) ? 'is-active' : ''}`}
              >
                <Icon name={l.icon} size={19} />
                <span>{l.label}</span>
              </Link>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}

export function Footer() {
  const copyLink = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast('Link copied', 'success');
    } catch (_) {
      toast('Could not copy the link', 'error');
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__term">
            <div className="term__bar">
              <span className="term__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="term__title">system status</span>
              <span className="term__tag">ONLINE</span>
            </div>
            <div className="footer__term-body">
              <BootLog />
            </div>
          </div>

          <div>
            <Brand style={{ marginBottom: 14 }} />
            <p className="muted" style={{ maxWidth: 360, fontSize: 14 }}>
              {site.tagline} — official builds of the plugins, mods and resource packs servers
              actually run, linked straight to the official source so every download is one click away.
            </p>
            <div className="row" style={{ gap: 9, marginTop: 16 }}>
              <span className="badge badge--purple">{stats.mods} projects</span>
              <span className="badge badge--cyan">One-click install</span>
              <span className="badge badge--pink">Free forever</span>
            </div>
          </div>

          <div>
            <h5>Browse</h5>
            <Link to="/mods">All projects</Link>
            <Link to="/mods?sort=downloads">Most downloaded</Link>
            <Link to="/mods?sort=rating">Top rated</Link>
            <Link to="/mods?sort=latest">Latest releases</Link>
          </div>

          <div>
            <h5>Explore</h5>
            <Link to="/search">Search the store</Link>
            <Link to="/mods?featured=1">Featured picks</Link>
            <Link to="/support">Support the crew</Link>
            <a
              href="https://github.com/kaklotaraditya50-bot/BPModsYT-Website/releases/latest"
              target="_blank"
              rel="noopener noreferrer"
            >
              Android app — APK
            </a>
            <a
              href="https://github.com/kaklotaraditya50-bot/BPModsYT-Website"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub source
            </a>
          </div>

          <div>
            <h5>Support</h5>
            <Link to="/support">Subscribe &amp; credits</Link>
            <a href={site.youtube} target="_blank" rel="noopener noreferrer">
              YouTube — {site.youtube_handle}
            </a>
            <button className="link" onClick={() => copyLink(window.location.origin)}>
              Copy store link
            </button>
          </div>
        </div>

        <div className="footer__credits">
          <span className="footer__credit">
            <Icon name="sparkles" size={14} />
            Credits: {(site.credits || []).map((c) => c.name).join(' · ')}
          </span>
          <span className="footer__copy">{site.copyright}</span>
        </div>

        <div className="footer__bottom">
          <span>
            © {new Date().getFullYear()} {site.name} — {site.footer_text}
          </span>
          <span className="row" style={{ gap: 16 }}>
            <span>Plugins. Mods. Resource packs. One click.</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
