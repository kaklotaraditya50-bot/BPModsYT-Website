/* Discovery pass 2: fill catalog gaps, then refetch everything with
   loader-aware file selection + gallery images.
   usage:  node scripts\discover2.js search
           node scripts\discover2.js fetch
*/
const fs = require('fs');
const path = require('path');

/* Final catalog. loaderPref = which Modrinth loader family to prefer when
   picking the downloadable file (server plugins -> paper/bukkit first). */
const CATALOG = [
  // server plugins
  { slug: 'geyser', pref: ['paper', 'spigot', 'bungeecord', 'velocity'] },
  { slug: 'floodgate', pref: ['paper', 'spigot', 'bungeecord', 'velocity', 'fabric'] },
  { slug: 'simple-voice-chat', pref: ['paper', 'spigot', 'bukkit', 'fabric'] },
  { slug: 'viaversion', pref: ['paper', 'spigot', 'bungeecord', 'velocity'] },
  { slug: 'viabackwards', pref: ['paper', 'spigot', 'bungeecord', 'velocity'] },
  { slug: 'viarewind', pref: ['paper', 'spigot', 'bungeecord', 'velocity'] },
  { slug: 'luckperms', pref: ['paper', 'spigot', 'bukkit', 'velocity'] },
  { slug: 'tab-was-taken', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'ajleaderboards', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'essentialsx', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'worldedit', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'worldguard', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'coreprotect', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'griefprevention', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'placeholderapi', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'spark', pref: ['paper', 'spigot', 'bukkit', 'fabric'] },
  { slug: 'chunky', pref: ['paper', 'spigot', 'bukkit', 'fabric'] },
  { slug: 'discordsrv', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'grimac', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'bedwars1058', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'skywars-plus', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'simple-combatlog', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'knockbacksync', pref: ['paper', 'spigot', 'bukkit'] },
  { slug: 'duels-optimised', pref: ['paper', 'spigot', 'bukkit'] },
  // client mods
  { slug: 'sodium', pref: ['fabric', 'quilt'] },
  { slug: 'lithium', pref: ['fabric', 'quilt'] },
  { slug: 'iris', pref: ['fabric', 'quilt'] },
  { slug: 'fabric-api', pref: ['fabric'] },
  { slug: 'appleskin', pref: ['fabric', 'quilt'] },
  { slug: 'jade', pref: ['fabric', 'quilt'] },
  { slug: 'modmenu', pref: ['fabric', 'quilt'] },
  // resource packs
  { slug: 'faithful-32x', pref: [] },
  { slug: 'short-swords', pref: [] },
  { slug: 'pvp-texture-pack', pref: [] },
  { slug: 'low-fire-pack', pref: [] },
];

const SEARCHES = [
  'skywars', 'bedwars', 'combat log', 'knockback pvp', 'duels plugin',
  'minigame arena', 'lifesteal', 'practice pvp',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search() {
  for (const q of SEARCHES) {
    try {
      const r = await fetch('https://api.modrinth.com/v2/search?query=' + encodeURIComponent(q) + '&limit=8');
      const j = await r.json();
      console.log(('[' + q + ']').padEnd(22), (j.hits || []).map((h) => h.slug + '(' + h.project_type.slice(0, 4) + ',' + Math.round(h.downloads / 1000) + 'k,' + (h.loaders || []).slice(0, 2).join('/') + ')').join(' | '));
    } catch (e) { console.log(q, 'ERR', e.message); }
    await sleep(350);
  }
}

function pickFile(versions, pref) {
  // versions come newest-first; prefer one whose loaders match pref
  for (const p of pref) {
    for (const v of versions) {
      if ((v.loaders || []).includes(p) && v.files && v.files[0]) {
        const f = v.files.find((x) => x.primary) || v.files[0];
        return { v, f };
      }
    }
  }
  for (const v of versions) {
    if (v.files && v.files[0]) {
      const f = v.files.find((x) => x.primary) || v.files[0];
      return { v, f };
    }
  }
  return { v: null, f: null };
}

async function fetchOne(slug, pref) {
  const r = await fetch('https://api.modrinth.com/v2/project/' + slug);
  if (!r.ok) return { slug, error: 'project ' + r.status };
  const p = await r.json();
  await sleep(280);
  const vr = await fetch('https://api.modrinth.com/v2/project/' + slug + '/version?limit=40');
  const versions = vr.ok ? await vr.json() : [];
  const { v, f } = pickFile(versions, pref);
  const gallery = (p.gallery || []).filter((g) => g.url).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  return {
    slug: p.slug, title: p.title, description: p.description, body: p.body || '',
    project_type: p.project_type, categories: p.categories, loaders: p.loaders,
    game_versions: (p.game_versions || []).slice(0, 8),
    downloads: p.downloads, followers: p.followers, icon_url: p.icon_url,
    license: p.license && p.license.id, source_url: p.source_url, issues_url: p.issues_url,
    date_created: p.date_created, date_modified: p.date_modified,
    gallery: gallery.slice(0, 5).map((g) => ({ url: g.url, title: g.title, featured: g.featured })),
    version: v && { name: v.name, version_number: v.version_number, game_versions: v.game_versions, loaders: v.loaders, date_published: v.date_published },
    file: f && { filename: f.filename, url: f.url, size: f.size, primary: f.primary },
  };
}

async function fetchAll() {
  const out = [];
  for (const { slug, pref } of CATALOG) {
    const m = await fetchOne(slug, pref);
    out.push(m);
    console.log(m.error ? 'MISS ' + slug + ' :: ' + m.error : 'OK   ' + slug.padEnd(20) + ' :: ' + (m.file ? (m.file.size / 1048576).toFixed(2) + ' MB ' + m.file.filename : 'NO FILE') + ' | gallery=' + m.gallery.length);
    await sleep(300);
  }
  fs.writeFileSync(path.join(__dirname, 'discovery2.json'), JSON.stringify(out, null, 2));
  const total = out.reduce((s, x) => s + (x.file ? x.file.size : 0), 0);
  console.log('wrote scripts/discovery2.json — ' + out.length + ' entries, files total ' + (total / 1048576).toFixed(1) + ' MB');
}

if (process.argv[2] === 'fetch') fetchAll();
else search();
