import React from 'react';
import { Link } from '../router';
import { mods, site, stats } from '../data';
import { formatCount } from '../lib';
import { Icon } from '../components/ui';
import { Reveal } from '../fx';

/* The portfolio is the content layer: big type, real artwork, opaque
   surfaces. No glass here on purpose. */
const works = [...mods]
  .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || b.downloads - a.downloads)
  .slice(0, 9);

export default function Portfolio() {
  return (
    <div className="page portfolio">
      <div className="container">
        <Reveal as="header" className="portfolio__head">
          <span className="eyebrow">Portfolio · OG BAAZIGAR</span>
          <h1 className="portfolio__title">
            Work the crew
            <br />
            actually shipped.
          </h1>
          <p className="portfolio__lede">
            A shelf, not a slideshow. Every piece below is a live project in the store: the
            plugins, mods and packs that servers and players run every day, linked straight to
            the official build.
          </p>
          <div className="portfolio__actions">
            <Link className="btn btn--primary btn--lg" to="/mods">
              <Icon name="grid" size={18} /> Browse the store
            </Link>
            <Link className="btn btn--lg" to="/support">
              <Icon name="heart" size={18} /> Support the crew
            </Link>
          </div>
        </Reveal>

        <Reveal as="section" className="portfolio__stats" delay={80}>
          <div>
            <b>{formatCount(stats.mods)}</b>
            <span>Projects shipped</span>
          </div>
          <div>
            <b>{formatCount(stats.downloads)}</b>
            <span>Downloads served</span>
          </div>
          <div>
            <b>{formatCount(stats.modders)}</b>
            <span>Creators credited</span>
          </div>
          <div>
            <b>{formatCount(stats.games)}</b>
            <span>Games covered</span>
          </div>
        </Reveal>

        <section className="portfolio__grid" aria-label="Selected work">
          {works.map((m, i) => (
            <Reveal
              key={m.slug}
              className={`work ${i % 5 === 0 || i % 5 === 3 ? 'work--wide' : ''}`}
              delay={(i % 3) * 70}
            >
              <Link className="work__media" to={`/mod/${m.slug}`} aria-label={m.name}>
                <img src={m.thumbnail} alt={m.name} loading="lazy" />
                <span className="work__badge">{m.category ? m.category.name : 'Project'}</span>
              </Link>
              <div className="work__body">
                <div className="work__index">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <i />
                  <span>{m.game ? m.game.name : 'Store'}</span>
                </div>
                <h2 className="work__title">
                  <Link to={`/mod/${m.slug}`}>{m.name}</Link>
                </h2>
                <p className="work__sum">{m.summary}</p>
                <div className="work__meta">
                  <span>{m.author ? m.author.display_name || m.author.username : 'OG BAAZIGAR'}</span>
                  <span className="row" style={{ gap: 6 }}>
                    <Icon name="download" size={14} /> {formatCount(m.downloads)}
                  </span>
                  <span className="row" style={{ gap: 6 }}>
                    <Icon name="package" size={14} /> {m.version || '1.0'}
                  </span>
                </div>
              </div>
            </Reveal>
          ))}
        </section>

        <Reveal as="section" className="portfolio__cta">
          <span className="eyebrow">Open for collaboration</span>
          <h2>Have a project that belongs on this shelf?</h2>
          <p>
            The store is a public catalogue. Reach the crew on YouTube or drop your build in the
            repo, and the next release ships to every install.
          </p>
          <div className="portfolio__actions">
            <a
              className="btn btn--primary btn--lg"
              href={site.youtube}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="youtube" size={18} /> Talk to the crew
            </a>
            <Link className="btn btn--lg" to="/support">
              Credits <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
