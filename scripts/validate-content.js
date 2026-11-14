/* -------------------------------------------------------------------------- */
/*  npm run validate                                                          */
/*                                                                             */
/*  Checks content/mods.json and gives plain-English errors before the site    */
/*  is built, so a typo cannot publish a broken page. Runs automatically       */
/*  before every build (including on Vercel).                                 */
/* -------------------------------------------------------------------------- */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const FILE = path.join(ROOT, 'content', 'mods.json');

/* Must match the "_required" list written inside content/mods.json itself —
   the guide is the contract we make the user keep, not a stricter one.      */
const REQUIRED = ['name', 'slug', 'category', 'download_url'];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const errors = [];
const warnings = [];
const fail = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

function load() {
  let text;
  try {
    text = fs.readFileSync(FILE, 'utf8');
  } catch (_) {
    console.error(`\n  ✗  Could not read content/mods.json\n\n     Expected it here: ${FILE}\n     See ADDING-MODS.md for how to create it.\n`);
    process.exit(1);
  }
  try {
    return JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch (e) {
    const m = /position (\d+)/.exec(e.message);
    const at = m ? Number(m[1]) : -1;
    const line = at >= 0 ? text.slice(0, at).split('\n').length : '?';
    console.error(`\n  ✗  content/mods.json is not valid JSON (error at about line ${line}).\n\n     ${e.message}\n\n     Most common cause: a missing or extra comma, or "smart quotes" like “ this.\n`);
    process.exit(1);
  }
}

function checkUrl(value, label, mod, { allowRelative = true, allowEmpty = false } = {}) {
  const v = String(value || '').trim();
  if (!v) {
    if (allowEmpty) return false;
    fail(`${mod}: ${label} is empty.`);
    return false;
  }
  if (/^https?:\/\//i.test(v)) return true;
  if (allowRelative && v.startsWith('/')) {
    // Binaries are not stored in the repo (git-ignored, GitHub's 100 MB cap):
    // a /files/ link would 404 on the live site because the build skips it.
    if (v.startsWith('/files/')) {
      fail(`${mod}: ${label} points to "${v}" but binaries are not stored in this repo. Paste the official direct link instead, e.g. https://cdn.modrinth.com/data/…/versions/…/file.jar.`);
      return false;
    }
    // A local path must exist in public/ or it will 404 on the live site.
    const onDisk = path.join(ROOT, 'public', v.replace(/^\/+/, '').split(/[?#]/)[0]);
    if (!fs.existsSync(onDisk)) {
      fail(`${mod}: ${label} points to "${v}" but that file is missing from public/. Copy it into public${v.split(/[?#]/)[0]} and commit.`);
      return false;
    }
    return true;
  }
  fail(`${mod}: ${label} must start with https:// (a link) or / (a file in the public folder). Got "${v}".`);
  return false;
}

function main() {
  const data = load();

  /* ---------------------------------------------------------- site block */
  if (!data.site || typeof data.site !== 'object') fail('The top-level "site" block is missing.');
  else if (!data.site.name) fail('site.name is missing (the store name shown in the header and footer).');

  /* -------------------------------------------------------- shared lists */
  const cats = Array.isArray(data.categories) ? data.categories : [];
  const games = Array.isArray(data.games) ? data.games : [];
  const authors = Array.isArray(data.authors) ? data.authors : [];

  if (!cats.length) fail('Add at least one entry to "categories".');
  if (!games.length) warn('No entries in "games" — mod.game must then match a game name you add here, or be a plain string.');

  const catSlugs = new Set();
  cats.forEach((c, i) => {
    if (!c.slug || !c.name) return fail(`categories[${i}] needs both "name" and "slug".`);
    if (!KEBAB.test(c.slug)) fail(`categories[${i}] slug "${c.slug}" must be lowercase-and-dashes only (example: "graphics-mods").`);
    if (catSlugs.has(c.slug)) fail(`categories: slug "${c.slug}" is used twice.`);
    catSlugs.add(c.slug);
  });

  const gameSlugs = new Set();
  games.forEach((g, i) => {
    if (!g.slug || !g.name) return fail(`games[${i}] needs both "name" and "slug".`);
    if (!KEBAB.test(g.slug)) fail(`games[${i}] slug "${g.slug}" must be lowercase-and-dashes only.`);
    if (gameSlugs.has(g.slug)) fail(`games: slug "${g.slug}" is used twice.`);
    gameSlugs.add(g.slug);
  });

  const gameNames = new Set(games.map((g) => String(g.name).toLowerCase()));

  const authorUsers = new Set();
  authors.forEach((a, i) => {
    if (!a.username) return fail(`authors[${i}] needs a "username".`);
    if (authorUsers.has(a.username)) fail(`authors: username "${a.username}" is listed twice.`);
    authorUsers.add(a.username);
  });

  /* ---------------------------------------------------------- the mods */
  const mods = Array.isArray(data.mods) ? data.mods : [];
  if (!mods.length) fail('"mods" is empty — add at least one mod so the store is not blank.');

  const slugs = new Set();

  mods.forEach((m, i) => {
    const label = `mods[${i}]${m && m.name ? ` (“${m.name}”)` : ''}`;
    if (!m || typeof m !== 'object') return fail(`${label} is not an object.`);

    REQUIRED.forEach((key) => {
      const v = m[key];
      if (v === undefined || v === null || String(v).trim() === '') fail(`${label}: missing "${key}".`);
    });

    if (m.slug) {
      if (!KEBAB.test(String(m.slug))) fail(`${label}: slug "${m.slug}" must be lowercase letters, digits and single dashes only (example: "dark-matter-shaders").`);
      if (slugs.has(m.slug)) fail(`${label}: slug "${m.slug}" is already used by another mod. Every slug must be unique — it becomes the web address /mod/<slug>.`);
      slugs.add(m.slug);
    }

    if (m.category && !catSlugs.has(m.category)) {
      fail(`${label}: category "${m.category}" is not in the "categories" list. Available: ${[...catSlugs].join(', ') || '(none)'}.`);
    }

    if (m.game && gameSlugs.size > 0 && !gameNames.has(String(m.game).toLowerCase())) {
      fail(`${label}: game "${m.game}" is not in the "games" list. Available: ${games.map((g) => g.name).join(', ')}.`);
    }

    if (m.author && authorUsers.size > 0 && !authorUsers.has(m.author)) {
      warn(`${label}: author "${m.author}" is not in the "authors" list — the mod will show without an author card.`);
    }

    if (m.summary && String(m.summary).length > 160) warn(`${label}: summary is ${String(m.summary).length} characters — keep it under 160 so it does not get cut off on cards.`);
    else if (!m.summary) warn(`${label}: no "summary" — the mod card will show a plain title with no one-liner.`);
    if (!m.description) warn(`${label}: no "description" — the About panel on the mod page will be hidden.`);
    if (!m.version) warn(`${label}: no "version" — the page will show the mod with no version badge.`);
    if (!m.published_at) warn(`${label}: no "published_at" — it will sort last under "Newest first". Use YYYY-MM-DD.`);

    if (Array.isArray(m.tags) && m.tags.some((t) => typeof t !== 'string')) fail(`${label}: "tags" must be an array of plain strings, like ["fps", "shaders"].`);

    if (Array.isArray(m.screenshots)) m.screenshots.forEach((s, j) => checkUrl(s, `screenshots[${j}]`, label));
    if (m.thumbnail) checkUrl(m.thumbnail, 'thumbnail', label);
    else warn(`${label}: no "thumbnail" — the card will show a plain colour block instead of an image.`);

    if (m.download_url) {
      checkUrl(m.download_url, 'download_url', label);
      if (!m.file_name && !/^https?:\/\//i.test(String(m.download_url))) {
        warn(`${label}: no "file_name" — the browser will suggest the raw path as the saved filename.`);
      }
    }

    if (m.published_at && !/^\d{4}-\d{2}-\d{2}$/.test(String(m.published_at))) {
      fail(`${label}: published_at must look like 2026-10-11 (YYYY-MM-DD), not "${m.published_at}".`);
    }

    if (m.rating !== undefined && (Number(m.rating) < 0 || Number(m.rating) > 5)) fail(`${label}: rating must be between 0 and 5.`);
    if (m.downloads !== undefined && Number(m.downloads) < 0) fail(`${label}: downloads cannot be negative.`);
  });

  /* ------------------------------------------------------------- report */
  const n = mods.length;
  if (errors.length) {
    console.error(`\n  ✗  content/mods.json has ${errors.length} problem${errors.length === 1 ? '' : 's'}:\n`);
    errors.forEach((e) => console.error(`      • ${e}`));
    console.error(`\n     Fix the file and run:  npm run validate\n     Or read the guide:     ADDING-MODS.md\n`);
    process.exit(1);
  }

  console.log(`\n  ✓  content/mods.json is valid — ${n} mod${n === 1 ? '' : 's'}, ${cats.length} categories, ${games.length} games, ${authors.length} authors.\n`);
  if (warnings.length) {
    warnings.forEach((w) => console.log(`      ⚠  ${w}`));
    console.log('');
  }
}

main();
