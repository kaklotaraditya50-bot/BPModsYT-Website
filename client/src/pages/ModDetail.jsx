import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from '../router';
import { getMod, relatedTo } from '../data';
import { formatBytes, formatCount, formatDate } from '../lib';
import { toast } from '../store';
import { Icon, Stars, Button, RatingLine, Avatar, Empty } from '../components/ui';
import { SubscribeGate } from '../components/SubscribeGate';
import { useSubscribed } from '../useSubscribed';
import { ModCard } from '../components/ModCard';
import { Reveal } from '../fx';

function renderProse(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const out = [];
  let list = null;

  const flush = () => {
    if (!list) return;
    const Tag = list.tag;
    out.push(
      <Tag key={`l${out.length}`}>
        {list.items.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </Tag>
    );
    list = null;
  };

  const pushList = (tag, text0) => {
    if (list && list.tag === tag) list.items.push(text0);
    else {
      flush();
      list = { tag, items: [text0] };
    }
  };

  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    const heading = line.match(/^#{1,3}\s+(.*)$/);
    if (heading) {
      flush();
      out.push(<h2 key={i}>{heading[1]}</h2>);
      return;
    }
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (bullet) {
      pushList('ul', bullet[1]);
      return;
    }
    const ordered = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    if (ordered) {
      pushList('ol', ordered[2]);
      return;
    }
    if (!line.trim()) {
      flush();
      return;
    }
    flush();
    out.push(<p key={i}>{line}</p>);
  });
  flush();
  return out;
}

/** Same-origin files can be saved directly; anything else opens in a new tab. */
const isExternal = (url) => /^https?:\/\//i.test(url || '');
/* a link that points straight at an archive (Modrinth CDN, release assets) —
   the browser downloads it as-is, so it can be labelled like a local file */
const isFileLink = (url) => /\.(jar|zip|tar\.gz|tgz|7z|rar|mcpack|mcaddon)([?#]|$)/i.test(url || '');

function DownloadButton({ mod, size = 'lg', block = false, variant = 'primary' }) {
  const href = mod.download_url || null;
  const subscribed = useSubscribed();
  const [gate, setGate] = useState(false);

  if (!href) {
    return (
      <Button size={size} block disabled icon="alert">
        Download unavailable
      </Button>
    );
  }

  const external = isExternal(href);

  /** Re-drive the real anchor so the browser handles the save natively. */
  const fire = () => {
    const a = document.createElement('a');
    a.href = href;
    if (external) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    } else {
      a.download = mod.file_name || '';
    }
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(`Downloading ${mod.file_name || mod.name}`, 'success');
  };

  const onClick = (e) => {
    /* already confirmed on this device -> let the anchor do its job */
    if (subscribed) {
      toast(`Downloading ${mod.file_name || mod.name}`, 'success');
      return;
    }
    e.preventDefault();
    setGate(true);
  };

  return (
    <>
      <a
        className={`btn btn--${variant} btn--${size} ${block ? 'btn--block' : ''}`}
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : { download: mod.file_name || undefined })}
        onClick={onClick}
      >
        <Icon name={external && !isFileLink(href) ? 'external' : 'download'} size={size === 'lg' ? 18 : 16} />
        {external && !isFileLink(href) ? 'Download · open link' : `Download · ${formatBytes(mod.file_size)}`}
      </a>
      <SubscribeGate
        open={gate}
        onClose={() => setGate(false)}
        onContinue={fire}
        fileLabel={mod.file_name || mod.name}
      />
    </>
  );
}

export default function ModDetail({ slug }) {
  const navigate = useNavigate();
  const [lightbox, setLightbox] = useState(null);

  const mod = getMod(slug);

  if (!mod) {
    return (
      <div className="page container" style={{ paddingTop: 50 }}>
        <Empty
          icon="search"
          title="Project not found"
          text="That project is not in the store. It may have been renamed or unpublished."
          action={
            <Button variant="primary" onClick={() => navigate('/mods')}>
              Back to the store
            </Button>
          }
        />
      </div>
    );
  }

  const related = relatedTo(mod, 4);
  const steps = String(mod.install_instructions || '')
    .split('\n')
    .map((s) => s.replace(/^\d+\.\s*/, ''))
    .filter(Boolean);

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast('Link copied to clipboard', 'success');
    } catch (_) {
      toast('Copy the URL from your address bar', 'info');
    }
  };

  return (
    <div className="page container">
      <Reveal>
        <div className="detail-hero">
        <div className="detail-hero__banner">
          <img src={mod.banner || mod.thumbnail} alt="" />
        </div>
        <div className="detail-hero__panel glass">
          <img className="detail-hero__thumb" src={mod.thumbnail} alt={mod.name} />
          <div style={{ minWidth: 0 }}>
            <div className="row row--wrap" style={{ gap: 8 }}>
              {mod.is_featured && <span className="badge badge--rgb">Featured</span>}
              {mod.category && (
                <Link to={`/mods?category=${mod.category.slug}`} className="badge badge--purple">
                  {mod.category.icon} {mod.category.name}
                </Link>
              )}
              {mod.game && (
                <Link to={`/mods?game=${mod.game.slug}`} className="badge badge--cyan">
                  {mod.game.icon} {mod.game.name}
                </Link>
              )}
              <span className="badge">v{mod.version || '1.0'}</span>
            </div>
            <h1 className="detail-hero__title">{mod.name}</h1>
            <div className="detail-meta">
              <RatingLine value={mod.rating_avg} count={mod.rating_count} />
              <span className="row" style={{ gap: 6 }}>
                <Icon name="download" size={15} /> <b>{formatCount(mod.downloads)}</b> downloads
              </span>
              <span className="row" style={{ gap: 6 }}>
                <Icon name="clock" size={15} /> Updated {formatDate(mod.created_at)}
              </span>
            </div>
          </div>
          <div className="detail-actions">
            <DownloadButton mod={mod} />
            <Button icon="external" onClick={share}>
              Copy link
            </Button>
          </div>
        </div>
        </div>
      </Reveal>

      <div className="detail-grid">
        <div className="stack" style={{ gap: 24 }}>
          {mod.description && (
            <Reveal as="section" className="panel">
              <h2 className="section__title" style={{ fontSize: 20, marginBottom: 16 }}>
                <i /> About this project
              </h2>
              <div className="prose">{renderProse(mod.description)}</div>
              {mod.tags && mod.tags.length > 0 && (
                <div className="row row--wrap" style={{ gap: 8, marginTop: 18 }}>
                  {mod.tags.map((t) => (
                    <Link key={t} to={`/search?q=${encodeURIComponent(t)}`} className="chip">
                      <Icon name="tag" size={13} /> {t}
                    </Link>
                  ))}
                </div>
              )}
            </Reveal>
          )}

          {mod.screenshots && mod.screenshots.length > 0 && (
            <Reveal as="section" className="panel">
              <h2 className="section__title" style={{ fontSize: 20, marginBottom: 16 }}>
                <i /> Screenshots
              </h2>
              <div className="gallery">
                {mod.screenshots.map((src, i) => (
                  <div key={src + i} className="gallery__item" onClick={() => setLightbox(i)}>
                    <img src={src} alt={`${mod.name} screenshot ${i + 1}`} loading="lazy" />
                  </div>
                ))}
              </div>
            </Reveal>
          )}

          {steps.length > 0 && (
            <Reveal as="section" className="panel">
              <h2 className="section__title" style={{ fontSize: 20, marginBottom: 16 }}>
                <i /> Installation
              </h2>
              <div className="steps">
                {steps.map((s, i) => (
                  <div className="step" key={i}>
                    <p>{s}</p>
                  </div>
                ))}
              </div>
              <div
                className="row mt-3"
                style={{ gap: 10, padding: '13px 15px', borderRadius: 13, background: 'rgba(255,209,102,.08)', border: '1px solid rgba(255,209,102,.3)' }}
              >
                <Icon name="alert" size={17} />
                <span className="small" style={{ color: '#ffe3a1' }}>
                  Always back up your server folder, worlds and mods/ before installing anything.
                </span>
              </div>
            </Reveal>
          )}

          <Reveal as="section" className="panel">
            <h2 className="section__title" style={{ fontSize: 20, marginBottom: 16 }}>
              <i /> Ratings & reviews
            </h2>
            <div className="row" style={{ gap: 18, flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1 }}>
                  {Number(mod.rating_avg || 0).toFixed(1)}
                </div>
                <Stars value={mod.rating_avg} size={18} />
                <div className="tiny dim" style={{ marginTop: 6 }}>
                  {formatCount(mod.rating_count)} review{mod.rating_count === 1 ? '' : 's'}
                </div>
              </div>
              <div className="grow" style={{ minWidth: 220 }}>
                <p className="small muted" style={{ margin: 0 }}>
                  Ratings are curated by the OG BAAZIGAR team from the YouTube showcase of this
                  project. Want to share your own? Leave a comment on the video.
                </p>
                <a
                  className="btn btn--sm mt-2"
                  href={mod.video_url || 'https://www.youtube.com/@trg_megamii'}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="youtube" size={14} /> Watch the showcase
                </a>
              </div>
            </div>
          </Reveal>

          {related.length > 0 && (
            <Reveal as="section" className="panel">
              <h2 className="section__title" style={{ fontSize: 20, marginBottom: 16 }}>
                <i /> You might also like
              </h2>
              <div className="grid-mods">
                {related.map((m) => (
                  <ModCard key={m.slug} mod={m} />
                ))}
              </div>
            </Reveal>
          )}
        </div>

        <aside className="detail-side">
          <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: 20 }}>
              <DownloadButton mod={mod} block />
              <p className="tiny dim" style={{ textAlign: 'center', margin: '12px 0 0' }}>
                {mod.download_url
                  ? 'One-click download · straight from the official source, no ads, no redirect walls'
                  : 'This project has no downloadable file yet'}
              </p>
            </div>
            <div style={{ padding: '0 20px 14px' }}>
              <div className="info-row">
                <span>File</span>
                <b className="truncate" style={{ maxWidth: 170 }}>{mod.file_name || '—'}</b>
              </div>
              <div className="info-row">
                <span>Size</span>
                <b>{formatBytes(mod.file_size)}</b>
              </div>
              <div className="info-row">
                <span>Version</span>
                <b>{mod.version}</b>
              </div>
              <div className="info-row">
                <span>Downloads</span>
                <b>{formatCount(mod.downloads)}</b>
              </div>
              <div className="info-row">
                <span>Rating</span>
                <b>{Number(mod.rating_avg || 0).toFixed(1)} / 5 ({mod.rating_count})</b>
              </div>
              <div className="info-row">
                <span>Category</span>
                <b>{mod.category ? mod.category.name : '—'}</b>
              </div>
              <div className="info-row">
                <span>Type</span>
                <b>{mod.game ? mod.game.name : '—'}</b>
              </div>
              <div className="info-row">
                <span>Published</span>
                <b>{formatDate(mod.created_at)}</b>
              </div>
            </div>
          </div>

          {mod.author && (
            <div className="panel">
              <div className="row" style={{ gap: 13 }}>
                <Avatar user={mod.author} size={46} />
                <div style={{ minWidth: 0 }}>
                  <div className="tiny dim">Provided by</div>
                  <b className="truncate">{mod.author.display_name || mod.author.username}</b>
                  {mod.author.role && <div className="tiny dim">{mod.author.role}</div>}
                </div>
              </div>
              {mod.author.bio && (
                <p className="small muted" style={{ marginBottom: 0 }}>
                  {mod.author.bio}
                </p>
              )}
              <Link className="link small" to={`/u/${mod.author.username}`} style={{ display: 'inline-block', marginTop: 10 }}>
                See all projects by {mod.author.username} →
              </Link>
            </div>
          )}

          <div className="panel">
            <div className="field__label mb-2">Quick links</div>
            <div className="stack" style={{ gap: 9 }}>
              {mod.category && (
                <Link className="link small" to={`/mods?category=${mod.category.slug}`}>
                  More in {mod.category.name}
                </Link>
              )}
              {mod.game && (
                <Link className="link small" to={`/mods?game=${mod.game.slug}`}>
                  More {mod.game.name}
                </Link>
              )}
              <Link className="link small" to="/support">
                Support the channel
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {lightbox !== null && mod.screenshots[lightbox] &&
        createPortal(
          /* portalled: `.page` carries a transform, which would otherwise make
             it the containing block for this fixed overlay */
          <div className="lightbox" onClick={() => setLightbox(null)}>
            <Button className="lightbox__close" variant="ghost" size="icon" aria-label="Close">
              <Icon name="x" size={20} />
            </Button>
            <img src={mod.screenshots[lightbox]} alt="" onClick={(e) => e.stopPropagation()} />
          </div>,
          document.body,
        )}
    </div>
  );
}
