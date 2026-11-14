import React from 'react';
import { Link } from '../router';
import { channel, site, stats } from '../data';
import { formatCount } from '../lib';
import { Icon, PageHead } from '../components/ui';
import { SubscribeCard, CreditsBlock } from '../components/Support';
import { Reveal } from '../fx';

export default function Support() {
  return (
    <div className="page container">
      <PageHead
        badge="Support"
        title="Support the crew"
        actions={
          <Link to="/mods" className="btn">
            <Icon name="grid" size={17} /> Browse mods
          </Link>
        }
      >
        <p className="muted" style={{ maxWidth: 640 }}>
          OG BAAZIGAR is built with love by the community. Subscribing to our YouTube channel is the
          fastest way to support us — you get mod showcases, install guides and giveaways, we get
          the motivation to keep shipping.
        </p>
      </PageHead>

      <Reveal>
        <div className="support-grid">
          <SubscribeCard />
          <CreditsBlock />
        </div>
      </Reveal>

      <Reveal as="section" className="section">
        <div className="section__head">
          <div>
            <h2 className="section__title">
              <i />
              <Icon name="heart" size={21} /> Ways to support
            </h2>
            <p className="section__sub">Small actions, huge difference — pick your favourite</p>
          </div>
        </div>
        <div className="grid-mods" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(230px,1fr))' }}>
          <div className="panel support-way">
            <span className="support-way__icon" style={{ background: 'rgba(255,0,0,.16)', color: '#ff6b6b' }}>
              <Icon name="youtube" size={22} />
            </span>
            <h4>Subscribe on YouTube</h4>
            <p className="muted small">
              One click on <b>{channel.handle || '@trg_megamii'}</b> — the channel logo on this page
              is pulled straight from YouTube on every build, so it is always up to date.
            </p>
            <a
              className="link row"
              style={{ gap: 7, fontSize: 14 }}
              href={channel.url || site.youtube}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open channel <Icon name="arrowRight" size={15} />
            </a>
          </div>

          <div className="panel support-way">
            <span className="support-way__icon" style={{ background: 'rgba(123,92,255,.16)', color: '#a58bff' }}>
              <Icon name="play" size={22} />
            </span>
            <h4>Watch the showcases</h4>
            <p className="muted small">
              Every mod here has a video walkthrough. Watching helps the channel and shows you
              exactly what the file does before you install it.
            </p>
            <a
              className="link row"
              style={{ gap: 7, fontSize: 14 }}
              href={channel.url || site.youtube}
              target="_blank"
              rel="noopener noreferrer"
            >
              Latest videos <Icon name="arrowRight" size={15} />
            </a>
          </div>

          <div className="panel support-way">
            <span className="support-way__icon" style={{ background: 'rgba(0,229,255,.14)', color: '#00e5ff' }}>
              <Icon name="share" size={22} />
            </span>
            <h4>Share the store</h4>
            <p className="muted small">
              Send OG BAAZIGAR to your squad — {formatCount(stats.mods)} mods and{' '}
              {formatCount(stats.downloads)} downloads and counting. Every share pushes the network
              forward.
            </p>
            <Link to="/mods" className="link row" style={{ gap: 7, fontSize: 14 }}>
              Grab a link <Icon name="arrowRight" size={15} />
            </Link>
          </div>

          <div className="panel support-way">
            <span className="support-way__icon" style={{ background: 'rgba(255,107,107,.14)', color: '#ff6b8b' }}>
              <Icon name="message" size={22} />
            </span>
            <h4>Report broken files</h4>
            <p className="muted small">
              Found a dead link or a bad file? Comment on the showcase video or open an issue on
              the GitHub repo — we swap broken files fast.
            </p>
            <a
              className="link row"
              style={{ gap: 7, fontSize: 14 }}
              href={channel.url || site.youtube}
              target="_blank"
              rel="noopener noreferrer"
            >
              Leave a comment <Icon name="arrowRight" size={15} />
            </a>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" className="section">
        <div className="panel" style={{ textAlign: 'center', padding: '40px 24px' }}>
          <h2 className="section__title center" style={{ justifyContent: 'center' }}>
            <span className="rgb-text">Credits & copyright</span>
          </h2>
          <p className="muted" style={{ maxWidth: 560, margin: '12px auto 0' }}>
            OG BAAZIGAR is a community showcase. Huge thanks to everyone who wrote code, designed
            artwork, tested builds and pushed the project forward.
          </p>
          <div style={{ maxWidth: 560, margin: '22px auto 0', textAlign: 'left' }}>
            <CreditsBlock />
          </div>
        </div>
      </Reveal>
    </div>
  );
}
