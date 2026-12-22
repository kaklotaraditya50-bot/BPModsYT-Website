import React, { useEffect } from 'react';
import { useRouter, matchPath } from './router';
import { site } from './data';
import { Icon, Button } from './components/ui';
import { Navbar, Footer } from './components/Layout';
import LiquidAurora from './components/LiquidAurora';
import { startPerfWatch, useScrollFX } from './fx';

import Home from './pages/Home';
import Browse from './pages/Browse';
import ModDetail from './pages/ModDetail';
import Portfolio from './pages/Portfolio';
import Support from './pages/Support';
import NotFound from './pages/NotFound';

const ROUTES = [
  { path: '/', view: () => <Home /> },
  { path: '/mods', view: () => <Browse /> },
  { path: '/search', view: () => <Browse mode="search" /> },
  { path: '/mod/:slug', view: (p) => <ModDetail slug={p.slug} /> },
  { path: '/portfolio', view: () => <Portfolio /> },
  { path: '/u/:username', view: (p) => <Browse mode="author" username={p.username} /> },
  { path: '/category/:slug', view: (p) => <Browse mode="category" preset={p.slug} /> },
  { path: '/support', view: () => <Support /> },
];

function matchRoute(path) {
  for (const r of ROUTES) {
    const params = matchPath(r.path, path);
    if (params) return r.view(params);
  }
  return <NotFound />;
}

export default function App() {
  const { path } = useRouter();

  useScrollFX();

  // one shared frame-time watchdog: it demotes <html data-perf> if the device
  // is actually struggling, whatever the device claims about itself
  useEffect(() => startPerfWatch(), []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [path]);

  useEffect(() => {
    document.title = site.name ? `${site.name} — ${site.tagline || 'Plugins. Mods. Resource packs. One click.'}` : 'OG BAAZIGAR';
  }, []);

  return (
    <>
      <div className="bg" data-liquid-ignore aria-hidden="true">
        <span className="blob blob--1" />
        <span className="blob blob--2" />
        <span className="blob blob--3" />
      </div>
      <LiquidAurora />
      <div className="vignette" data-liquid-ignore aria-hidden="true" />
      <div className="grain" data-liquid-ignore aria-hidden="true" />
      {site.announcement && (
        <div className="announce">
          <Icon name="sparkles" size={14} />
          <span>{site.announcement}</span>
        </div>
      )}
      <Navbar />
      <main id="main">
        <div className="route" key={path}>
          {matchRoute(path)}
        </div>
      </main>
      <Footer />
    </>
  );
}

/* Re-exported so pages can render the same "could not load" empty state
   without dragging an API layer back in. */
export function ErrorState({ title = 'Nothing here yet', text, action }) {
  return (
    <div className="empty">
      <div className="empty__icon">
        <Icon name="alert" size={30} />
      </div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action && <div style={{ marginTop: 18 }}>{action}</div>}
    </div>
  );
}

export { Button };
