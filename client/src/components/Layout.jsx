import React, { useEffect, useState } from 'react';
import { Link, useRouter } from '../router';
import { site, stats } from '../data';
import { toast } from '../store';
import { Icon, Button } from './ui';

const NAV_LINKS = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/mods', label: 'Mods', icon: 'grid' },
  { to: '/search', label: 'Search', icon: 'search' },
  { to: '/support', label: 'Support', icon: 'heart' },
];

function isActive(path, to) {
  if (to === '/') return path === '/';
  if (to === '/mods') return path === '/mods' || path.startsWith('/mod/');
  if (to === '/search') return path === '/search';
  return path === to || path.startsWith(`${to}/`);
}

export function Brand({ style }) {
  return (
    <Link to="/" className="brand" style={style} aria-label={`${site.name || 'OG BAAZIGAR'} home`}>
      <span className="brand__mark">OG</span>
      <span className="brand__text">
        OG <span>BAAZIGAR</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const { path } = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  return (
    <>
      <header className="nav">
        <div className="container nav__inner">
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
          <div>
            <Brand style={{ marginBottom: 14 }} />
            <p className="muted" style={{ maxWidth: 360, fontSize: 14 }}>
              {site.tagline} — a curated vault of performance boosters, graphic overhauls and
              gameplay mods, ready to install in one click.
            </p>
            <div className="row" style={{ gap: 9, marginTop: 16 }}>
              <span className="badge badge--purple">{stats.mods} mods</span>
              <span className="badge badge--cyan">One-click install</span>
              <span className="badge badge--pink">Free forever</span>
            </div>
          </div>

          <div>
            <h5>Browse</h5>
            <Link to="/mods">All mods</Link>
            <Link to="/mods?sort=downloads">Most downloaded</Link>
            <Link to="/mods?sort=rating">Top rated</Link>
            <Link to="/mods?sort=latest">Latest releases</Link>
          </div>

          <div>
            <h5>Explore</h5>
            <Link to="/mods">All mods</Link>
            <Link to="/mods?sort=downloads">Most downloaded</Link>
            <Link to="/search">Search the store</Link>
            <Link to="/support">Credits</Link>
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
            <span>Discover. Download. Mod. Play.</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
