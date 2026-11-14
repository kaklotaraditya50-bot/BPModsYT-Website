import React from 'react';
import { Link } from '../router';
import { formatCount, formatDate, formatBytes } from '../lib';
import { Icon, Stars } from './ui';
import { useTilt } from '../fx';

/* loader tags shown as chips on the card (the rest stay on the detail page) */
const LOADER_TAGS = new Set([
  'paper', 'spigot', 'purpur', 'folia', 'velocity', 'bungeecord',
  'fabric', 'quilt', 'forge', 'neoforge', 'bukkit',
]);

const daysSince = (value) => {
  if (!value) return Infinity;
  const d = new Date(String(value).length === 10 ? `${value}T00:00:00Z` : String(value));
  if (Number.isNaN(d.getTime())) return Infinity;
  return (Date.now() - d.getTime()) / 86400000;
};

export function ModCard({ mod }) {
  const isNew = daysSince(mod.created_at) < 14;
  const ref = useTilt();
  const loaders = (mod.tags || []).filter((t) => LOADER_TAGS.has(t)).slice(0, 3);
  return (
    <article ref={ref} className="card card--hover mod-card tilt">
      <Link to={`/mod/${mod.slug}`} className="mod-card__media" aria-label={mod.name}>
        {mod.thumbnail ? (
          <img src={mod.thumbnail} alt={mod.name} loading="lazy" />
        ) : (
          <div style={{ width: '100%', height: '100%', background: 'var(--rgb)' }} />
        )}
        <div className="mod-card__badges">
          {mod.is_featured && <span className="badge badge--rgb">Featured</span>}
          {!mod.is_featured && isNew && <span className="badge badge--green">New</span>}
          {mod.game && (
            <span className="badge badge--type" data-type={mod.game.slug}>
              {mod.game.icon} {mod.game.short || mod.game.name}
            </span>
          )}
        </div>
      </Link>
      <div className="mod-card__body">
        <div className="mod-card__head">
          <span className="mod-card__icon" style={mod.category ? { borderColor: mod.category.color } : undefined}>
            {mod.icon ? <img src={mod.icon} alt="" loading="lazy" /> : (mod.category ? mod.category.icon : '🧩')}
          </span>
          <div style={{ minWidth: 0 }}>
            <h3 className="mod-card__title">
              <Link to={`/mod/${mod.slug}`}>{mod.name}</Link>
            </h3>
            <div className="mod-card__meta">
              {mod.category && (
                <Link
                  to={`/mods?category=${mod.category.slug}`}
                  className="badge"
                  style={{ textTransform: 'none', letterSpacing: 0 }}
                >
                  {mod.category.icon} {mod.category.name}
                </Link>
              )}
              {mod.author && (
                <Link to={`/u/${mod.author.username}`} className="mod-card__by">
                  {mod.author.display_name || mod.author.username}
                </Link>
              )}
            </div>
          </div>
        </div>
        {mod.summary && <p className="mod-card__sum">{mod.summary}</p>}
        {loaders.length > 0 && (
          <div className="mod-card__tags">
            {loaders.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        )}
        <div className="mod-card__foot">
          <span className="row" style={{ gap: 7 }}>
            <Stars value={mod.rating_avg} size={13} />
            <b>{Number(mod.rating_avg || 0).toFixed(1)}</b>
            <span className="dim">({formatCount(mod.rating_count)})</span>
          </span>
          <span className="row" style={{ gap: 6 }}>
            <Icon name="download" size={14} />
            <b>{formatCount(mod.downloads)}</b>
          </span>
          <span className="row dim" style={{ gap: 6 }}>
            <Icon name="package" size={14} />
            <b>{formatBytes(mod.file_size)}</b>
          </span>
        </div>
      </div>
    </article>
  );
}

export function RankCard({ mod, rank }) {
  const ref = useTilt(6);
  return (
    <article ref={ref} className="card card--hover rank-card tilt">
      <span className="rank-card__no">{String(rank).padStart(2, '0')}</span>
      <Link to={`/mod/${mod.slug}`}>
        <img className="rank-card__img" src={mod.thumbnail} alt={mod.name} loading="lazy" />
      </Link>
      <div className="grow" style={{ minWidth: 0 }}>
        <h4 style={{ margin: 0, fontSize: 15.5 }} className="truncate">
          <Link to={`/mod/${mod.slug}`}>{mod.name}</Link>
        </h4>
        <div className="mod-card__meta" style={{ marginTop: 6 }}>
          <span>
            {mod.game && mod.game.icon} {mod.game && mod.game.name}
          </span>
        </div>
        <div className="row" style={{ gap: 10, marginTop: 7, fontSize: 12.5 }}>
          <span className="row" style={{ gap: 5 }}>
            <Icon name="download" size={13} /> <b>{formatCount(mod.downloads)}</b>
          </span>
          <span className="row" style={{ gap: 5, color: '#ffc94d' }}>
            <Icon name="star" size={13} /> <b>{Number(mod.rating_avg || 0).toFixed(1)}</b>
          </span>
        </div>
      </div>
    </article>
  );
}

export function ModRow({ mod }) {
  return (
    <div className="card card--hover" style={{ display: 'flex', gap: 14, padding: 12, alignItems: 'center' }}>
      <Link to={`/mod/${mod.slug}`}>
        <img className="rank-card__img" src={mod.thumbnail} alt={mod.name} style={{ width: 96, height: 60 }} />
      </Link>
      <div className="grow" style={{ minWidth: 0 }}>
        <h4 style={{ margin: 0, fontSize: 15 }} className="truncate">
          <Link to={`/mod/${mod.slug}`}>{mod.name}</Link>
        </h4>
        <div className="tiny dim" style={{ marginTop: 4 }}>
          {mod.category && mod.category.name} · updated {formatDate(mod.created_at)}
        </div>
      </div>
      <span className="badge badge--cyan">{formatCount(mod.downloads)} downloads</span>
    </div>
  );
}
