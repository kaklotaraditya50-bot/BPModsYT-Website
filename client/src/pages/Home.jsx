import React, { useState } from 'react';
import { Link, useNavigate } from '../router';
import { home, site } from '../data';
import { formatCount } from '../lib';
import { Icon, Button } from '../components/ui';
import { ModCard, RankCard } from '../components/ModCard';
import { SubscribeCard, CreditsBlock } from '../components/Support';
import HeroGrid from '../components/HeroGrid';
import HeroCgi from '../components/HeroCgi';
import HeroScene from '../components/HeroScene';
import { Reveal } from '../fx';

function Section({ title, icon, sub, to, toLabel = 'View all', children }) {
  return (
    <Reveal as="section" className="section">
      <div className="section__head">
        <div>
          <h2 className="section__title">
            <i />
            {icon && <Icon name={icon} size={21} />}
            {title}
          </h2>
          {sub && <p className="section__sub">{sub}</p>}
        </div>
        {to && (
          <Link to={to} className="link row" style={{ gap: 7, fontSize: 14 }}>
            {toLabel} <Icon name="arrowRight" size={16} />
          </Link>
        )}
      </div>
      {children}
    </Reveal>
  );
}

function Hero({ stats, cards }) {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const submit = (e) => {
    e.preventDefault();
    navigate(`/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
  };
  return (
    <div className="hero">
      <HeroGrid />
      <HeroScene items={cards} />
      <HeroCgi />
      <div className="container hero__inner">
        <span className="hero__badge">
          <i /> {site.announcement || `Live store · ${formatCount(stats.downloads)} total downloads`}
        </span>
        <h1 className="hero__title">
          Plugins. Mods. Packs. <em>One click.</em>
        </h1>
        <p className="hero__sub">
          Official builds of Geyser, LuckPerms, Sodium, Faithful and 30+ more — every download
          links straight to the official file, so it starts instantly with no redirect pages, no
          account and no ads.
        </p>
        <form className="term hero__search" onSubmit={submit}>
          <div className="term__bar">
            <span className="term__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="term__title">root@ogbaazigar: ~/store — search.sh</span>
            <span className="term__tag">TLS 1.3 · SECURE</span>
          </div>
          <div className="term__body">
            <span className="term__prompt" aria-hidden="true">
              $
            </span>
            <input
              className="input"
              placeholder='search geyser luckperms sodium "faithful"'
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search projects"
            />
            <Button type="submit" variant="primary" size="lg">
              Exec
            </Button>
          </div>
        </form>
        <div className="hero__stats">
          <div className="hero__stat">
            <b>{formatCount(stats.mods)}</b>
            <span>Projects</span>
          </div>
          <div className="hero__stat">
            <b>{formatCount(stats.downloads)}</b>
            <span>Downloads</span>
          </div>
          <div className="hero__stat">
            <b>{formatCount(stats.modders)}</b>
            <span>Creators</span>
          </div>
          <div className="hero__stat">
            <b>{formatCount(stats.reviews)}</b>
            <span>Reviews</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { featured, trending, latest, popular, categories, games, stats } = home;

  return (
    <div className="page">
      <div className="container">
        <Hero stats={stats} cards={[...featured, ...latest, ...popular]} />

        {featured.length > 0 && (
          <div className="home-split">
            <Section
              title="Featured"
              icon="sparkles"
              sub="Staff picks from the OG BAAZIGAR crew"
              to="/mods?featured=1"
            >
              <div className="grid-mods grid-mods--tight">
                {featured.map((m) => (
                  <ModCard key={m.slug} mod={m} />
                ))}
              </div>
            </Section>

            <Section
              title="Top downloaded"
              icon="trending"
              sub="The files this store serves most"
              to="/mods?sort=downloads"
            >
              <div className="stack" style={{ gap: 12 }}>
                {trending.map((m, i) => (
                  <RankCard key={m.slug} mod={m} rank={i + 1} />
                ))}
              </div>
            </Section>
          </div>
        )}

        <Section title="Browse categories" icon="layers" sub="Jump straight into the kind of project you need" to="/mods">
          <div className="grid-cats">
            {categories.map((c) => (
              <Link key={c.slug} to={`/mods?category=${c.slug}`} className="card card--hover cat-tile" style={{ ['--cat']: c.color }}>
                <span className="cat-tile__count">{c.mod_count}</span>
                <div className="cat-tile__icon" style={{ borderColor: c.color, boxShadow: `0 0 26px -10px ${c.color}` }}>
                  {c.icon}
                </div>
                <h4>{c.name}</h4>
                <p>{c.description}</p>
              </Link>
            ))}
          </div>
        </Section>

        <Section title="Latest releases" icon="clock" sub="Fresh builds from the upstream authors" to="/mods?sort=latest">
          <div className="grid-mods">
            {latest.map((m) => (
              <ModCard key={m.slug} mod={m} />
            ))}
          </div>
        </Section>

        <Section title="Popular right now" icon="trending" sub="All-time download leaders" to="/mods?sort=downloads">
          <div className="grid-mods">
            {popular.map((m) => (
              <ModCard key={m.slug} mod={m} />
            ))}
          </div>
        </Section>

        <Section title="Browse by type" icon="gamepad" sub="Plugins for servers, mods for clients, packs for looks" to="/mods">
          <div className="row row--wrap" style={{ gap: 11 }}>
            {games.map((g) => (
              <button key={g.slug} className="chip" onClick={() => navigate(`/mods?game=${g.slug}`)}>
                <span style={{ fontSize: 17 }}>{g.icon}</span> {g.name}
                <span className="dim">· {g.mod_count}</span>
              </button>
            ))}
          </div>
        </Section>

        <Reveal as="section" className="section">
          <div className="section__head">
            <div>
              <h2 className="section__title">
                <i />
                <Icon name="heart" size={21} /> Support the channel
              </h2>
              <p className="section__sub">Subscribe for mod showcases, guides and giveaways</p>
            </div>
            <Link to="/support" className="link row" style={{ gap: 7, fontSize: 14 }}>
              Support page <Icon name="arrowRight" size={16} />
            </Link>
          </div>
          <div className="support-grid">
            <SubscribeCard compact />
            <CreditsBlock compact />
          </div>
        </Reveal>

        <Reveal as="section" className="section">
          <div className="panel" style={{ textAlign: 'center', padding: '46px 26px', position: 'relative', overflow: 'hidden' }}>
            <div
              style={{
                position: 'absolute',
                inset: '-60% -20% auto -20%',
                height: 320,
                background: 'radial-gradient(circle at 50% 0%, rgba(123,92,255,.5), transparent 70%)',
                pointerEvents: 'none',
              }}
            />
            <h2 className="section__title center" style={{ justifyContent: 'center', position: 'relative' }}>
              <span className="rgb-text">Ready to arm your server?</span>
            </h2>
            <p className="muted" style={{ maxWidth: 520, margin: '12px auto 0', position: 'relative' }}>
              Every file is a one-click install straight from the official source — no account, no
              redirect walls. Grab what you need, then join the channel for showcases and giveaways.
            </p>
            <div className="row center mt-3" style={{ position: 'relative' }}>
              <Button variant="primary" size="lg" onClick={() => navigate('/mods')} icon="grid">
                Browse the store
              </Button>
              <a className="btn btn--lg" href={site.youtube} target="_blank" rel="noopener noreferrer">
                <Icon name="youtube" size={18} /> Subscribe on YouTube
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
