/* -------------------------------------------------------------------------- */
/*  npm run feed                                                              */
/*                                                                            */
/*  Builds public/data/store.json — the single public document the Android    */
/*  app reads. It is committed to this public repository, so every install    */
/*  of the app sees the same catalogue after a refresh: no server, no         */
/*  database, no account.                                                     */
/*                                                                            */
/*  Publishing an update:                                                     */
/*    • a mod  → edit content/mods.json, commit.                              */
/*    • an app  → upload the APK to a GitHub Release, then bump the entry in  */
/*                content/apps.json and commit.                               */
/*                                                                            */
/*  The feed is served from GitHub raw / jsDelivr (see app/README.md).        */
/* -------------------------------------------------------------------------- */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const MODS = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'mods.json'), 'utf8'));
const CHANNEL = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'channel.json'), 'utf8'));
const APPS_FILE = path.join(ROOT, 'content', 'apps.json');
const APPS = fs.existsSync(APPS_FILE)
  ? JSON.parse(fs.readFileSync(APPS_FILE, 'utf8'))
  : { apps: [] };

const OUT = path.join(ROOT, 'public', 'data', 'store.json');

const REPO = 'kaklotaraditya50-bot/BPModsYT-Website';
const BRANCH = 'main';
/* Absolute asset base: artwork lives next to this feed in the same repo. */
const ASSET_BASE = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/public`;

const abs = (p) => {
  if (!p) return '';
  if (/^https?:\/\//i.test(p)) return p;
  return `${ASSET_BASE}${p.startsWith('/') ? '' : '/'}${p}`;
};

const categoryBySlug = new Map((MODS.categories || []).map((c) => [c.slug, c]));
const gameByName = new Map((MODS.games || []).map((g) => [String(g.name).toLowerCase(), g]));
const authorByUser = new Map((MODS.authors || []).map((a) => [a.username, a]));

const projects = (MODS.mods || []).map((m) => {
  const cat = categoryBySlug.get(m.category) || null;
  const game = m.game ? gameByName.get(String(m.game).toLowerCase()) || null : null;
  const author = authorByUser.get(m.author) || null;
  return {
    slug: m.slug,
    name: m.name,
    summary: m.summary || '',
    description: m.description || '',
    version: m.version || '',
    category: cat ? cat.slug : m.category || '',
    category_name: cat ? cat.name : '',
    accent: cat && cat.color ? cat.color : '#39ff88',
    game: game ? game.slug : '',
    game_name: game ? game.name : m.game || '',
    game_short: game ? game.short || game.name : '',
    tags: Array.isArray(m.tags) ? m.tags : [],
    thumbnail_url: abs(m.thumbnail),
    banner_url: abs(m.banner),
    screenshots: (Array.isArray(m.screenshots) ? m.screenshots : []).map(abs),
    icon_url: abs(m.icon),
    download_url: m.download_url || '',
    file_name: m.file_name || '',
    file_size: Number(m.file_size) || 0,
    license: m.license || '',
    source_url: m.source_url || '',
    author: author ? author.username : m.author || '',
    author_name: author ? author.name : m.author || '',
    published_at: m.published_at || '',
    featured: !!m.featured,
    downloads: Number(m.downloads) || 0,
    rating: Number(m.rating) || 0,
    rating_count: Number(m.rating_count) || 0,
    install_instructions: m.install_instructions || '',
  };
});

const apps = (APPS.apps || [])
  .filter((a) => a && a.package && a.version_code != null)
  .map((a) => ({
    package: String(a.package),
    name: a.name || '',
    summary: a.summary || '',
    icon_url: abs(a.icon),
    version_name: String(a.version_name || ''),
    version_code: Number(a.version_code) || 0,
    apk_url: a.apk_url || '',
    sha256: a.sha256 || '',
    size_bytes: Number(a.size_bytes) || 0,
    min_sdk: Number(a.min_sdk) || 26,
    changelog: a.changelog || '',
    published_at: a.published_at || '',
  }));

const downloads = projects.reduce((n, p) => n + p.downloads, 0);
const reviews = projects.reduce((n, p) => n + p.rating_count, 0);

const feed = {
  schema: 1,
  generated_at: new Date().toISOString(),
  source: {
    repo: REPO,
    branch: BRANCH,
    feed: `https://raw.githubusercontent.com/${REPO}/${BRANCH}/public/data/store.json`,
    mirror: `https://cdn.jsdelivr.net/gh/${REPO}@${BRANCH}/public/data/store.json`,
  },
  store: {
    name: (MODS.site && MODS.site.name) || 'OG BAAZIGAR',
    tagline: (MODS.site && MODS.site.tagline) || '',
    announcement: (MODS.site && MODS.site.announcement) || '',
    youtube: (MODS.site && MODS.site.youtube) || CHANNEL.url || '',
    copyright: (MODS.site && MODS.site.copyright) || '',
    footer_text: (MODS.site && MODS.site.footer_text) || '',
    credits: (MODS.site && Array.isArray(MODS.site.credits) ? MODS.site.credits : []).map((c) => ({
      name: c.name || '',
      role: c.role || '',
      url: c.url || '',
    })),
  },
  channel: {
    name: CHANNEL.name || '',
    handle: CHANNEL.handle || '',
    url: CHANNEL.url || '',
    avatar_url: abs(CHANNEL.avatar),
    description: CHANNEL.description || '',
  },
  stats: {
    projects: projects.length,
    downloads,
    authors: (MODS.authors || []).length,
    reviews,
  },
  categories: (MODS.categories || []).map((c) => ({
    slug: c.slug,
    name: c.name,
    color: c.color || '#39ff88',
    description: c.description || '',
  })),
  games: (MODS.games || []).map((g) => ({
    slug: g.slug,
    name: g.name,
    short: g.short || g.name,
  })),
  projects,
  apps,
};

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(feed, null, 2) + '\n', 'utf8');

const kb = (fs.statSync(OUT).size / 1024).toFixed(1);
console.log(
  `public/data/store.json updated — ${projects.length} projects, ${apps.length} app(s), ${kb} kB`
);
