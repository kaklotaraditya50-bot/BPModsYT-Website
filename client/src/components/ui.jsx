import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

/* ------------------------------------------------------------------ icons */

const P = {
  home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.6V21h14V9.6" /><path d="M9.5 21v-6h5v6" /></>,
  grid: <><rect x="3" y="3" width="7.5" height="7.5" rx="1.8" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20.5 20.5-3.6-3.6" /></>,
  download: <><path d="M12 3.5v11.5" /><path d="m7 10.5 5 5 5-5" /><path d="M4.5 20.5h15" /></>,
  upload: <><path d="M12 20.5V9" /><path d="m7 13.5 5-5 5 5" /><path d="M4.5 3.5h15" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c0-3.8 3.4-6 7.5-6s7.5 2.2 7.5 6" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.3 2.9-5.4 6.5-5.4s6.5 2.1 6.5 5.4" /><path d="M16.8 5.4a3.5 3.5 0 0 1 0 6.5" /><path d="M18.4 14.8c1.7.8 2.8 2.3 2.8 4.3" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.1 14.6a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5v.2a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1h.2a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" /></>,
  chart: <><path d="M3.5 20.5h17" /><rect x="5" y="10.5" width="3.6" height="7" rx="1.2" /><rect x="10.4" y="5" width="3.6" height="12.5" rx="1.2" /><rect x="15.8" y="13.5" width="3.6" height="4" rx="1.2" /></>,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  edit: <><path d="M12.5 20.5H21" /><path d="M16.6 3.9a2.1 2.1 0 0 1 3 3L7.4 19.1 3.5 20.5l1.4-3.9z" /></>,
  trash: <><path d="M3.5 6.5h17" /><path d="M8.5 6.5v-2a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v2" /><path d="M18.6 6.5 17.7 20a1.6 1.6 0 0 1-1.6 1.5H7.9A1.6 1.6 0 0 1 6.3 20L5.4 6.5" /><path d="M10 11v6" /><path d="M14 11v6" /></>,
  check: <><path d="m4.5 12.5 5 5 10-11" /></>,
  x: <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>,
  menu: <><path d="M3.5 6.5h17" /><path d="M3.5 12h17" /><path d="M3.5 17.5h17" /></>,
  logout: <><path d="M9.5 20.5H5.5a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2h4" /><path d="m15.5 16.5 5-4.5-5-4.5" /><path d="M20.5 12h-11" /></>,
  login: <><path d="M14.5 3.5h4a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-4" /><path d="m8.5 7.5-4 4.5 4 4.5" /><path d="M4.5 12h11" /></>,
  tag: <><path d="M20.6 13.4 12 22l-9-9V4h9z" /><circle cx="7.6" cy="7.6" r="1.4" /></>,
  message: <><path d="M20.5 11.6a8.2 8.2 0 0 1-8.8 8.2 9 9 0 0 1-3.7-.9L3.5 20.5l1.6-4.3a8.2 8.2 0 0 1-1.1-4.2 8.2 8.2 0 0 1 8.4-8.2 8.2 8.2 0 0 1 8.1 7.8z" /></>,
  shield: <><path d="M12 21.5s7.8-3.4 7.8-9.6V5.3L12 2.5 4.2 5.3v6.6c0 6.2 7.8 9.6 7.8 9.6z" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.7 5.7A10.6 10.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a18 18 0 0 1-3.5 4.2" /><path d="M6.6 7A17.6 17.6 0 0 0 2.5 12s3.5 6.5 9.5 6.5a10 10 0 0 0 4-.8" /></>,
  arrowRight: <><path d="M4.5 12h15" /><path d="m13 6 6 6-6 6" /></>,
  arrowLeft: <><path d="M19.5 12h-15" /><path d="m11 6-6 6 6 6" /></>,
  filter: <><path d="M4 5h16l-6.2 7.6V19l-3.6 1.8v-8.2z" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2.6" /><circle cx="8.6" cy="9.6" r="1.7" /><path d="m4 18.5 5-5 4 4 3-3 4 4" /></>,
  folder: <><path d="M3 7a2 2 0 0 1 2-2h3.8l2 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5.3l3.4 2" /></>,
  chevronDown: <><path d="m6 9.5 6 6 6-6" /></>,
  chevronRight: <><path d="m9.5 6 6 6-6 6" /></>,
  sparkles: <><path d="m12 3 1.9 4.6 4.6 1.9-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z" /><path d="m18.5 15.5.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" /></>,
  trending: <><path d="m3 17 6-6 4 4 7.5-7.5" /><path d="M14.5 7H21v6.5" /></>,
  lock: <><rect x="4.5" y="10" width="15" height="10.5" rx="2.5" /><path d="M8 10V7.2a4 4 0 0 1 8 0V10" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2.6" /><path d="m3.6 7.2 8.4 5.8 8.4-5.8" /></>,
  package: <><path d="m12 2.8 8.4 4.6v9.2L12 21.2 3.6 16.6V7.4z" /><path d="M3.8 7.5 12 12l8.2-4.5" /><path d="M12 12v9.2" /></>,
  save: <><path d="M19 20.5H5a1.8 1.8 0 0 1-1.8-1.8V5.3A1.8 1.8 0 0 1 5 3.5h11l4.8 4.8v10.4A1.8 1.8 0 0 1 19 20.5z" /><path d="M16.5 20.5v-7.8H7.5v7.8" /><path d="M7.5 3.5v4.6h7" /></>,
  gamepad: <><path d="M7.2 7h9.6a4.6 4.6 0 0 1 4.5 5.5l-.8 4a3 3 0 0 1-5.1 1.4l-1.4-1.5H9.9l-1.4 1.5a3 3 0 0 1-5.1-1.4l-.8-4A4.6 4.6 0 0 1 7.2 7z" /><path d="M7.5 11.2h3" /><path d="M9 9.7v3" /><circle cx="16" cy="11" r="1" /><circle cx="18" cy="13.4" r="1" /></>,
  layers: <><path d="m12 3 8.5 4.7L12 12.4 3.5 7.7z" /><path d="m3.5 12.5 8.5 4.7 8.5-4.7" /><path d="m3.5 16.9 8.5 4.7 8.5-4.7" /></>,
  refresh: <><path d="M20.5 12a8.5 8.5 0 1 1-2.5-6" /><path d="M20.5 4v5.5H15" /></>,
  alert: <><path d="M10.4 4 2.7 17.3A1.9 1.9 0 0 0 4.4 20.2h15.2a1.9 1.9 0 0 0 1.7-2.9L13.6 4a1.9 1.9 0 0 0-3.2 0z" /><path d="M12 9.5v4" /><path d="M12 17h.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5" /><path d="M12 7.8h.01" /></>,
  checkCircle: <><circle cx="12" cy="12" r="9" /><path d="m8 12.2 2.8 2.8L16 9" /></>,
  xCircle: <><circle cx="12" cy="12" r="9" /><path d="m9.2 9.2 5.6 5.6" /><path d="m14.8 9.2-5.6 5.6" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.6" /><path d="M3.5 10h17" /><path d="M8 3v4" /><path d="M16 3v4" /></>,
  activity: <><path d="M3 12.5h4l2.5 6.5 4-15 2.5 8.5H21" /></>,
  dollar: <><path d="M12 2.5v19" /><path d="M17 6.5c0-1.9-2.2-3-5-3s-5 1.1-5 3 2 2.9 5 3.5 5 1.6 5 3.5-2.2 3-5 3-5-1.1-5-3" /></>,
  star: <><path d="m12 3.4 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.9l6.1-.9z" /></>,
  heart: <><path d="M12 20.3s-7.2-4.4-7.2-9.6A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.2 3.3c0 5.2-7.2 9.6-7.2 9.6z" /></>,
  external: <><path d="M14 3.5h6.5V10" /><path d="M20.5 3.5 11 13" /><path d="M18 14v5.5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2h5.5" /></>,
  server: <><rect x="3" y="4" width="18" height="7" rx="2.2" /><rect x="3" y="13" width="18" height="7" rx="2.2" /><path d="M7 7.5h.01" /><path d="M7 16.5h.01" /></>,
  youtube: <><rect x="2.5" y="5.5" width="19" height="13" rx="3.6" /><path d="m10.2 9.4 5 2.6-5 2.6z" /></>,
  play: <><circle cx="12" cy="12" r="9" /><path d="M10 8.6 15.4 12 10 15.4z" /></>,
  share: <><circle cx="18" cy="5.5" r="2.8" /><circle cx="6" cy="12" r="2.8" /><circle cx="18" cy="18.5" r="2.8" /><path d="m8.5 10.6 7-3.6M8.5 13.4l7 3.6" /></>,
  terminal: <><rect x="2.5" y="4" width="19" height="16" rx="2.5" /><path d="m7 9.5 3 2.5-3 2.5" /><path d="M12.5 15h4.5" /></>,
  skull: <><path d="M12 2.5a8 8 0 0 0-8 8c0 2.6 1.2 4.4 2.6 5.6.5.4.9 1 .9 1.7v1.7h9v-1.7c0-.7.4-1.3.9-1.7C18.8 14.9 20 13.1 20 10.5a8 8 0 0 0-8-8z" /><circle cx="9" cy="11" r="1.8" /><circle cx="15" cy="11" r="1.8" /><path d="M12 14.2v2.2" /></>,
  code: <><path d="m8.5 8-4.5 4 4.5 4" /><path d="m15.5 8 4.5 4-4.5 4" /><path d="m13.5 5-3 14" /></>,
  radar: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.5" /><path d="m12 12 6.4-6.4" /><circle cx="12" cy="12" r="1" /></>,
  bug: <><path d="M8.5 8a3.5 3.5 0 0 1 7 0" /><rect x="7" y="8" width="10" height="11" rx="5" /><path d="M7 12.5H3.5M17 12.5h3.5M7.5 17H4.5M16.5 17h3M8 8.5 5.5 6M16 8.5 18.5 6" /></>,
  key: <><circle cx="8" cy="14.5" r="4.5" /><path d="m11.5 11.5 8-8" /><path d="m16.5 6.5 2.5 2.5" /><path d="m19 4 2 2" /></>,
};

export function Icon({ name, size = 18, className = '', strokeWidth = 2 }) {
  const path = P[name];
  if (!path) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {path}
    </svg>
  );
}

export function StarIcon({ size = 15, filled = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.7} strokeLinejoin="round" aria-hidden="true">
      <path d="m12 3.4 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.9l6.1-.9z" />
    </svg>
  );
}

/* ----------------------------------------------------------------- button */

export function Button({
  variant = 'ghost',
  size,
  loading,
  icon,
  block,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  const cls = [
    'btn',
    variant !== 'ghost' ? `btn--${variant}` : '',
    size ? `btn--${size}` : '',
    block ? 'btn--block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button type={type} className={cls} {...rest} disabled={loading || rest.disabled}>
      {loading ? <span className="spinner spinner--sm" style={{ margin: 0 }} /> : icon ? <Icon name={icon} size={size === 'sm' ? 15 : 17} /> : null}
      {children}
    </button>
  );
}

/* ----------------------------------------------------------------- stars */

export function Stars({ value = 0, size = 15, onChange, className = '' }) {
  const v = Math.round(Number(value) || 0);
  if (onChange) {
    return (
      <span className={`stars stars--interactive ${className}`} role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            className={n <= v ? 'is-on' : ''}
            onClick={() => onChange(n)}
          >
            <StarIcon size={size + 4} filled={n <= v} />
          </button>
        ))}
      </span>
    );
  }
  return (
    <span className={`stars ${v === 0 ? 'stars--empty' : ''} ${className}`} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} size={size} filled={n <= v} />
      ))}
    </span>
  );
}

export function RatingLine({ value, count, size = 14 }) {
  return (
    <span className="row" style={{ gap: 7 }}>
      <Stars value={value} size={size} />
      <b style={{ fontSize: size - 1 }}>{Number(value || 0).toFixed(1)}</b>
      {count !== undefined && <span className="dim tiny">({count})</span>}
    </span>
  );
}

/* -------------------------------------------------------------- skeletons */

export function Skeleton({ h = 14, w = '100%', r = 8, className = '', style }) {
  return <div className={`skeleton ${className}`} style={{ height: h, width: w, borderRadius: r, ...style }} />;
}

export function SkeletonCard() {
  return (
    <div className="sk-card">
      <div className="skeleton sk-media" style={{ borderRadius: 0 }} />
      <div className="sk-body">
        <div className="skeleton sk-line sk-line--md" />
        <div className="skeleton sk-line sk-line--sm" />
        <div className="skeleton sk-line" style={{ width: '65%' }} />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="skeleton-grid">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

export function Spinner({ small }) {
  return <span className={`spinner ${small ? 'spinner--sm' : ''}`} />;
}

/* ------------------------------------------------------------- empty state */

export function Empty({ icon = 'search', title, text, action }) {
  return (
    <div className="empty">
      <div className="empty__icon">
        <Icon name={icon} size={30} />
      </div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action && <div style={{ marginTop: 20 }}>{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ modal */

export function Modal({ open, onClose, title, children, footer, wide }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  /* Portalled to <body>: an ancestor with `filter`/`backdrop-filter` (the
     glass panels) becomes the containing block for position:fixed, which
     would trap the backdrop and let an `overflow:hidden` hero clip it. */
  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div className={`modal ${wide ? 'modal--lg' : ''}`} role="dialog" aria-modal="true">
        {title && (
          <div className="modal__head">
            <h3 className="modal__title">{title}</h3>
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
              <Icon name="x" size={18} />
            </Button>
          </div>
        )}
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

/* ------------------------------------------------------------- pagination */

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  const items = [];
  const push = (p, label = p, active = false, disabled = false) =>
    items.push(
      <button
        key={`${label}-${p}-${items.length}`}
        className={active ? 'is-active' : ''}
        disabled={disabled}
        onClick={() => onChange(p)}
      >
        {label}
      </button>
    );

  push(Math.max(1, page - 1), '‹', false, page <= 1);
  const window = 1;
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= window) push(p, p, p === page);
    else if (p === page - window - 1 || p === page + window + 1) push(p, '…', false, true);
  }
  push(Math.min(pages, page + 1), '›', false, page >= pages);

  return <div className="pagination">{items}</div>;
}

/* ------------------------------------------------------------------- tabs */

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          className={value === t.value ? 'is-active' : ''}
          onClick={() => onChange(t.value)}
        >
          {t.label}
          {t.count !== undefined && <span className="dim"> · {t.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ forms */

export function Field({ label, hint, error, children, className = '' }) {
  return (
    <label className={`field ${className}`}>
      {label && <span className="field__label">{label}</span>}
      {children}
      {hint && !error && <span className="hint">{hint}</span>}
      {error && <span className="error-text">{error}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="switch">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="switch__track" />
      {label && <span style={{ fontSize: 14, fontWeight: 600 }}>{label}</span>}
    </label>
  );
}

export function Avatar({ user, size = 34 }) {
  const style = { width: size, height: size, fontSize: size * 0.4 };
  const name = (user && (user.display_name || user.username)) || '?';
  if (user && user.avatar) {
    return (
      <span className="avatar" style={style}>
        <img src={user.avatar} alt={name} />
      </span>
    );
  }
  return (
    <span className="avatar" style={style} title={name}>
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}

export function PageHead({ badge, title, children, actions }) {
  return (
    <header className="page-head">
      <div className="row spread row--wrap">
        <div>
          {badge && <span className="badge badge--rgb">{badge}</span>}
          <h1>{title}</h1>
          {children}
        </div>
        {actions && <div className="row row--wrap">{actions}</div>}
      </div>
    </header>
  );
}

export function CardGrid({ children, cols }) {
  return <div className="grid-mods" style={cols ? { gridTemplateColumns: cols } : undefined}>{children}</div>;
}

export function Confirm({ open, title, message, confirmLabel = 'Delete', onConfirm, onCancel, danger = true, extra }) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p style={{ margin: 0, color: 'var(--muted)' }}>{message}</p>
      {extra}
    </Modal>
  );
}
