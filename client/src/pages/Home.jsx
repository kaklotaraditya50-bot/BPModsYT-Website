import React from 'react';
import { Link } from '../router';
import { home, site } from '../data';
import { formatCount } from '../lib';
import { Icon } from '../components/ui';
import { SubscribeCard, CreditsBlock } from '../components/Support';
import { Reveal } from '../fx';

function Marquee({ items }) {
  const loop = [...items, ...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {loop.map((t, i) => (
          <span key={`${t}-${i}`} className="marquee__item">
            {t}
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}

function Meta({ mod }) {
  return (
    <span className="meta-line">
      {mod.category && <span>{mod.category.name}</span>}
      <span className="row" style={{ gap: 5 }}>
        <Icon name="download" size={13} /> {formatCount(mod.downloads)}
      </span>
      <span className="row" style={{ gap: 5 }}>
        <Icon name="star" size={13} /> {Number(mod.rating_avg || 0).toFixed(1)}
      </span>
    </span>
  );
}

export default function Home() {
  const { featured, latest, popular, categories, games, stats } = home;

  const spotlight = featured[0] || popular[0];
  const floaters = [...featured.slice(1), ...popular].filter((m) => m.slug !== spotlight.slug).slice(0, 2);
  const bento = [...featured.slice(1), ...latest].filter(
    (m, i, all) => all.findIndex((x) => x.slug === m.slug) === i
  ).slice(0, 4);
  const index = popular.slice(0, 6);

  return (
    <div className="page home">
      {/* ---------------------------------------------------------- masthead */}
      <section className="masthead">
        <div className="container masthead__inner">
          <div className="masthead__copy">
            <span className="eyebrow">
              <i /> Public catalogue · {formatCount(stats.mods)} projects
            </span>
            <h1 className="masthead__title">
              The store for
              <br />
              everything
              <br />
              you <span className="masthead__accent">play.</span>
            </h1>
            <p className="masthead__sub">
              Official builds of Geyser, LuckPerms, Sodium, Faithful and 30+ more. Every
              download links straight to the source: no redirect pages, no account, no ads.
            </p>
            <div className="masthead__actions">
              <Link className="btn btn--primary btn--lg" to="/mods">
                Browse the store <Icon name="arrowRight" size={17} />
              </Link>
              <Link className="btn btn--lg" to="/portfolio">
                <Icon name="layers" size={17} /> See the portfolio
              </Link>
            </div>
          </div>

          {spotlight && (
            <div className="masthead__stage">
              <Link to={`/mod/${spotlight.slug}`} className="spotlight">
                <div className="spotlight__media">
                  <img src={spotlight.thumbnail} alt={spotlight.name} />
                  <span className="spotlight__badge">Featured</span>
                </div>
                <div className="spotlight__body">
                  <span className="spotlight__kicker">
                    {spotlight.game ? spotlight.game.name : 'Store'} · {spotlight.category ? spotlight.category.name : 'Project'}
                  </span>
                  <h2>{spotlight.name}</h2>
                  <p>{spotlight.summary}</p>
                  <Meta mod={spotlight} />
                </div>
              </Link>

              {floaters.map((m, i) => (
                <Link
                  key={m.slug}
                  to={`/mod/${m.slug}`}
                  className={`floater floater--${i + 1}`}
                >
                  <img src={m.thumbnail} alt="" loading="lazy" />
                  <span>
                    <b>{m.name}</b>
                    <i>{formatCount(m.downloads)} downloads</i>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <Marquee items={games.map((g) => g.name)} />
      </section>

      <div className="container">
        {/* ------------------------------------------------------------ bento */}
        <Reveal as="section" className="bento" aria-label="Fresh from the shelf">
          {bento.map((m, i) => (
            <Link
              key={m.slug}
              to={`/mod/${m.slug}`}
              className={`bento__card bento__card--${i + 1}`}
            >
              <div className="bento__media">
                <img src={m.thumbnail} alt={m.name} loading="lazy" />
              </div>
              <div className="bento__body">
                <span className="bento__kicker">{m.category ? m.category.name : 'Project'}</span>
                <h3>{m.name}</h3>
                <Meta mod={m} />
              </div>
            </Link>
          ))}
        </Reveal>

        {/* ------------------------------------------------------------ index */}
        <Reveal as="section" className="section">
          <div className="section__head">
            <div>
              <h2 className="section__title">Most wanted</h2>
              <p className="section__sub">The files this store serves most</p>
            </div>
            <Link to="/mods?sort=downloads" className="link row" style={{ gap: 7, fontSize: 14 }}>
              Full index <Icon name="arrowRight" size={16} />
            </Link>
          </div>
          <div className="index-list">
            {index.map((m, i) => (
              <Link key={m.slug} to={`/mod/${m.slug}`} className="index-row">
                <span className="index-row__no">{String(i + 1).padStart(2, '0')}</span>
                <img className="index-row__img" src={m.thumbnail} alt="" loading="lazy" />
                <span className="index-row__name">
                  <b>{m.name}</b>
                  <i>{m.author ? m.author.display_name || m.author.username : 'OG BAAZIGAR'}</i>
                </span>
                <span className="index-row__cat">{m.category ? m.category.name : 'Project'}</span>
                <span className="index-row__meta">
                  {formatCount(m.downloads)} <Icon name="download" size={13} />
                </span>
                <Icon name="chevronRight" size={16} />
              </Link>
            ))}
          </div>
        </Reveal>

        {/* ------------------------------------------------------------- band */}
        <Reveal as="section" className="band">
          <div className="band__copy">
            <span className="eyebrow">The shelf in numbers</span>
            <h2>Built once, served to everyone.</h2>
            <p>
              One public catalogue powers the website, every install and every update. When
              the crew ships, the whole store moves with it.
            </p>
            <Link className="btn btn--primary" to="/portfolio">
              Open the portfolio <Icon name="arrowRight" size={16} />
            </Link>
          </div>
          <div className="band__stats">
            <div>
              <b>{formatCount(stats.mods)}</b>
              <span>Projects</span>
            </div>
            <div>
              <b>{formatCount(stats.downloads)}</b>
              <span>Downloads</span>
            </div>
            <div>
              <b>{formatCount(stats.modders)}</b>
              <span>Creators</span>
            </div>
            <div>
              <b>{formatCount(stats.reviews)}</b>
              <span>Ratings</span>
            </div>
          </div>
        </Reveal>

        {/* ------------------------------------------------------- categories */}
        <Reveal as="section" className="section">
          <div className="section__head">
            <div>
              <h2 className="section__title">Browse by shelf</h2>
              <p className="section__sub">Jump straight into the kind of project you need</p>
            </div>
            <Link to="/mods" className="link row" style={{ gap: 7, fontSize: 14 }}>
              All projects <Icon name="arrowRight" size={16} />
            </Link>
          </div>
          <div className="cat-list">
            {categories.map((c) => (
              <Link key={c.slug} to={`/mods?category=${c.slug}`} className="cat-row">
                <span className="cat-row__icon" style={{ color: c.color }}>
                  {c.icon}
                </span>
                <span className="cat-row__name">{c.name}</span>
                <span className="cat-row__desc">{c.description}</span>
                <span className="cat-row__count">{c.mod_count}</span>
                <Icon name="chevronRight" size={15} />
              </Link>
            ))}
          </div>
        </Reveal>

        {/* ---------------------------------------------------------- support */}
        <Reveal as="section" className="section">
          <div className="section__head">
            <div>
              <h2 className="section__title">Support the crew</h2>
              <p className="section__sub">Subscribe for showcases, guides and giveaways</p>
            </div>
            <a className="link row" style={{ gap: 7, fontSize: 14 }} href={site.youtube} target="_blank" rel="noopener noreferrer">
              Open YouTube <Icon name="arrowRight" size={16} />
            </a>
          </div>
          <div className="support-grid">
            <SubscribeCard compact />
            <CreditsBlock compact />
          </div>
        </Reveal>
      </div>
    </div>
  );
}
