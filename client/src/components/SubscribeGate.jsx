import React, { useState } from 'react';
import { Modal, Button, Icon } from './ui';
import { channel, site } from '../data';
import { markSubscribed, useSubscribed } from '../useSubscribed';

const FALLBACK_AVATAR = 'https://www.google.com/s2/favicons?domain=youtube.com&sz=256';

/**
 * First-download gate: confirm you're subscribed to @TRG_MEGAMII, then the
 * download fires. Confirmed once per device — every later download is one click.
 */
export function SubscribeGate({ open, onClose, onContinue, fileLabel }) {
  const subscribed = useSubscribed();
  const [broken, setBroken] = useState(false);
  const [opening, setOpening] = useState(false);

  const url = channel.url || site.youtube;
  const name = channel.name || 'TRG MEGAMII';
  const avatar = broken ? FALLBACK_AVATAR : channel.avatar || FALLBACK_AVATAR;

  const openChannel = () => {
    setOpening(true);
    window.open(url, '_blank', 'noopener,noreferrer');
    /* give the tab a moment to actually open before the button re-enables */
    setTimeout(() => setOpening(false), 1200);
  };

  const go = () => {
    markSubscribed();
    if (onContinue) onContinue();
    if (onClose) onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="One quick thing first"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Not now
          </Button>
          <Button variant="primary" icon="check" onClick={go}>
            I&apos;ve subscribed — continue
          </Button>
        </>
      }
    >
      <div className="gate">
        <span className="gate__avatar">
          <img
            src={avatar}
            alt={`${name} channel logo`}
            onError={() => setBroken(true)}
            loading="lazy"
          />
          <i className="gate__live" aria-hidden="true" />
        </span>

        <div className="gate__copy">
          <p className="gate__lead">
            {subscribed ? (
              <>
                You&apos;re on the list — thanks for backing <strong>{name}</strong>.
              </>
            ) : (
              <>
                Every file on OG BAAZIGAR is free, official and linked straight to the source —
                no redirect pages, no ads. All we ask before your first download:
              </>
            )}
          </p>
          <ul className="gate__steps">
            <li>
              <Icon name="youtube" size={16} /> Subscribe to <strong>{name}</strong> on
              YouTube
            </li>
            <li>
              <Icon name="download" size={16} /> Come back and grab{' '}
              {fileLabel ? <strong>{fileLabel}</strong> : 'your file'} in one click
            </li>
          </ul>
          <p className="gate__note">
            We don&apos;t check anything through your account — this is a one-time,
            on-device confirmation.
          </p>
        </div>

        <Button
          variant="danger"
          size="lg"
          icon="youtube"
          block
          onClick={openChannel}
          disabled={opening}
        >
          {subscribed ? 'Open the channel' : `Subscribe to ${name}`}
        </Button>
      </div>
    </Modal>
  );
}

export default SubscribeGate;
