import React, { useState } from 'react';
import { channel, site } from '../data';
import { Icon, Button, Skeleton } from './ui';

const FALLBACK_AVATAR = 'https://www.google.com/s2/favicons?domain=youtube.com&sz=256';

const SUB_KEY = 'ogbaazigar_subscribed';
/* flag written before the brand rename — kept only so it can be carried over */
const LEGACY_SUB_KEY = 'bpmodsyt_subscribed';

/** True once the visitor has clicked Subscribe (remembered on this device only). */
function useSubscribed() {
  const [subscribed, setSubscribed] = useState(() => {
    try {
      if (localStorage.getItem(SUB_KEY) === '1') return true;
      if (localStorage.getItem(LEGACY_SUB_KEY) === '1') {
        localStorage.setItem(SUB_KEY, '1');
        localStorage.removeItem(LEGACY_SUB_KEY);
        return true;
      }
      return false;
    } catch (_) {
      return false;
    }
  });
  const subscribe = () => {
    try {
      localStorage.setItem(SUB_KEY, '1');
      localStorage.removeItem(LEGACY_SUB_KEY);
    } catch (_) {}
    setSubscribed(true);
    window.open(site.youtube || channel.url, '_blank', 'noopener,noreferrer');
  };
  return { subscribed, subscribe };
}

export function SubscribeCard({ compact = false }) {
  const { subscribed, subscribe } = useSubscribed();
  const [broken, setBroken] = useState(false);

  const url = channel.url || site.youtube;
  const avatar = broken ? FALLBACK_AVATAR : channel.avatar || FALLBACK_AVATAR;
  const name = channel.name || 'TRG MEGAMII';

  const go = () => subscribe();

  return (
    <div className={`sub-card ${compact ? 'sub-card--compact' : ''}`}>
      <div className="sub-card__glow" aria-hidden="true" />
      <div className="sub-card__head">
        <span className="sub-card__avatar">
          <img
            src={avatar}
            alt={`${name} channel logo`}
            onError={() => setBroken(true)}
            loading="lazy"
          />
          <i className="sub-card__live" title="Logo synced from YouTube" />
        </span>
        <div style={{ minWidth: 0 }}>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge--red">
              <Icon name="youtube" size={13} /> YouTube
            </span>
            {channel.avatar_live && <span className="badge">logo auto-synced</span>}
            {subscribed && (
              <span className="badge badge--cyan">
                <Icon name="check" size={12} /> subscribed
              </span>
            )}
          </div>
          <h3 className="sub-card__name">{name}</h3>
          <p className="sub-card__desc">
            {channel.description || 'Mod showcases, install guides and giveaways — subscribe to support the crew.'}
          </p>
        </div>
      </div>

      <div className="sub-card__actions">
        <Button variant="danger" size="lg" icon="youtube" onClick={go}>
          {subscribed ? 'Open channel' : 'Subscribe now'}
        </Button>
        <a className="btn" href={url} target="_blank" rel="noopener noreferrer">
          <Icon name="external" size={17} /> {(url || '').replace('https://', '')}
        </a>
      </div>

      <p className="sub-card__foot">
        <Icon name="heart" size={14} /> Support with love — every subscription keeps OG BAAZIGAR growing.
      </p>
    </div>
  );
}

export function CreditsBlock({ compact = false }) {
  const credits =
    site.credits || [
      { name: 'JatinGamerZ', role: 'Founder & main developer' },
      { name: 'OG BAAZIGAR', role: 'Co-developer · all rights holder' },
      { name: 'TRG MEGAMII', role: 'Channel partner & supporter', url: 'https://www.youtube.com/@trg_megamii' },
    ];
  return (
    <div className={`credits ${compact ? 'credits--compact' : ''}`}>
      <div className="credits__head">
        <Icon name="sparkles" size={17} />
        <span>Credits</span>
      </div>
      <ul className="credits__list">
        {credits.map((c) => (
          <li key={c.name}>
            {c.url ? (
              <a href={c.url} target="_blank" rel="noopener noreferrer">
                {c.name}
              </a>
            ) : (
              <b>{c.name}</b>
            )}
            <span>{c.role}</span>
          </li>
        ))}
      </ul>
      <p className="credits__copy">{site.copyright || 'Copyright © OG BAAZIGAR'}</p>
    </div>
  );
}
