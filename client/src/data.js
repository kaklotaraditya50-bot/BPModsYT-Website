/* -------------------------------------------------------------------------- */
/*  The whole site reads from ONE file:  content/mods.json                     */
/*                                                                             */
/*  That file is imported at build time and bundled into the site, so editing  */
/*  it on github.com and committing is all it takes to change the store.       */
/* -------------------------------------------------------------------------- */

import raw from '../../content/mods.json';
import channelRaw from '../../content/channel.json';

export const site = raw.site || {};
export const guide = raw._guide || '';
export const requiredFields = raw._required || [];

/** Auto-refreshed from the YouTube channel page by `npm run sync` (runs on every build). */
export const channel = channelRaw;

const catBySlug = new Map((raw.categories || []).map((c) => [c.slug, c]));
const gameByName = new Map((raw.games || []).map((g) => [String(g.name).toLowerCase(), g]));
const authorByUser = new Map((raw.authors || []).map((a) => [a.username, a]));

export const categories = raw.categories || [];
export const games = raw.games || [];
export const authors = raw.authors || [];

/**
 * Mods are normalised into the shape the UI components expect, so a flat
 * JSON entry like `{ category: "graphics" }` becomes
 * `{ category: { name, slug, color, icon } }` etc.
 */
export const mods = (raw.mods || []).map((m) => ({
  ...m,
  id: m.slug,
  category: catBySlug.get(m.category) || null,
  game: m.game ? gameByName.get(String(m.game).toLowerCase()) || { name: m.game, slug: '', icon: '🎮' } : null,
  author: authorByUser.get(m.author) || null,
  rating_avg: Number(m.rating) || 0,
  rating_count: Number(m.rating_count) || 0,
  is_featured: !!m.featured,
  created_at: m.published_at,
  has_file: !!m.download_url,
}));

/* ------------------------------------------------------------------ lookups */

export function getMod(slug) {
  return mods.find((m) => m.slug === slug) || null;
}

export function getCategory(slug) {
  return catBySlug.get(slug) || null;
}

export function getAuthor(username) {
  return authorByUser.get(username) || null;
}

export function modsByAuthor(username) {
  return mods.filter((m) => m.author && m.author.username === username);
}

export function relatedTo(mod, limit = 4) {
  const pool = mods.filter((m) => m.slug !== mod.slug);
  const same = pool.filter(
    (m) =>
      (mod.category && m.category && m.category.slug === mod.category.slug) ||
      (mod.game && m.game && m.game.slug === mod.game.slug)
  );
  const rest = pool.filter((m) => !same.includes(m));
  return [...same, ...rest]
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, limit);
}

/* ------------------------------------------------------------- site stats */

export const stats = {
  mods: mods.length,
  downloads: mods.reduce((n, m) => n + (Number(m.downloads) || 0), 0),
  modders: authors.length,
  reviews: mods.reduce((n, m) => n + (Number(m.rating_count) || 0), 0),
  categories: categories.length,
  games: games.length,
};

/** The payload the home page renders from. */
export const home = {
  stats,
  categories: categories.map((c) => ({
    ...c,
    mod_count: mods.filter((m) => m.category && m.category.slug === c.slug).length,
  })),
  games: games.map((g) => ({
    ...g,
    mod_count: mods.filter((m) => m.game && m.game.slug === g.slug).length,
  })),
  featured: mods.filter((m) => m.is_featured).slice(0, 8),
  trending: [...mods].sort((a, b) => b.downloads - a.downloads).slice(0, 6),
  latest: [...mods].sort((a, b) => String(b.created_at).localeCompare(String(a.created_at))).slice(0, 8),
  popular: [...mods].sort((a, b) => b.downloads - a.downloads).slice(0, 8),
};

/* --------------------------------------------------------------- browsing */

const SORTS = {
  latest: (a, b) => String(b.created_at).localeCompare(String(a.created_at)),
  downloads: (a, b) => b.downloads - a.downloads,
  rating: (a, b) => b.rating_avg - a.rating_avg || b.rating_count - a.rating_count,
  name: (a, b) => a.name.localeCompare(b.name),
  trending: (a, b) => b.downloads - a.downloads,
};

const PER_PAGE = 12;

export function queryMods({ q = '', category = '', game = '', author = '', sort = 'latest', page = 1 } = {}) {
  let list = mods;

  if (category) list = list.filter((m) => m.category && m.category.slug === category);
  if (game) list = list.filter((m) => m.game && m.game.slug === game);
  if (author) list = list.filter((m) => m.author && m.author.username === author);

  const needle = String(q).trim().toLowerCase();
  if (needle) {
    list = list.filter((m) =>
      [
        m.name,
        m.summary,
        m.description,
        m.version,
        m.author ? m.author.username : '',
        m.game ? m.game.name : '',
        m.category ? m.category.name : '',
        ...(m.tags || []),
      ]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    );
  }

  const sorted = [...list].sort(SORTS[sort] || SORTS.latest);
  const total = sorted.length;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const current = Math.min(Math.max(1, Number(page) || 1), pages);

  return {
    items: sorted.slice((current - 1) * PER_PAGE, current * PER_PAGE),
    total,
    page: current,
    pages,
    sort,
    limit: PER_PAGE,
  };
}
