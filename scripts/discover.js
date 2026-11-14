/* One-off discovery: search Modrinth for candidate projects, then fetch full
   metadata (project + latest version) for a chosen slug list.
   usage:  node scripts\discover.js            -> prints search results
           node scripts\discover.js fetch      -> fetches metadata for SLUGS below
*/
const SLUGS = [
  // server plugins
  'geyser', 'floodgate', 'simple-voice-chat', 'viaversion', 'viabackwards',
  'luckperms', 'ajleaderboards', 'tab-was-taken', 'essentialsx', 'worldedit',
  'placeholderapi', 'spark', 'chunky', 'discordsrv', 'grim',
  'combatlogx', 'bedwars', 'skywars', 'viarewind', 'protocol-lib',
  'citizens', 'worldguard', 'coreprotect', 'nuancervc', 'griefprevention',
  // client mods
  'sodium', 'lithium', 'iris', 'fabric-api', 'appleskin', 'jade', 'modmenu', 'indium',
  // resource packs
  'faithful-32x', 'pvp-texture-pack', 'short-swords', 'bedwars-resource-pack',
];

const QUERIES = [
  'grim anticheat', 'combatlogx', 'bedwars plugin', 'skywars plugin',
  'faithful resource pack', 'pvp resource pack', 'hud resource pack',
  'short swords', 'resource pack 1.8 pvp', 'viarewind',
  'coreprotect', 'worldguard', 'griefprevention', 'protocol-lib', 'citizens',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function search() {
  for (const q of QUERIES) {
    try {
      const r = await fetch('https://api.modrinth.com/v2/search?query=' + encodeURIComponent(q) + '&limit=6');
      const j = await r.json();
      console.log(('[' + q + ']').padEnd(24), (j.hits || []).map((h) => h.slug + '(' + h.project_type.slice(0, 4) + ',' + Math.round(h.downloads / 1000) + 'k)').join(' | '));
    } catch (e) { console.log(q, 'ERR', e.message); }
    await sleep(350);
  }
}

async function fetchOne(slug) {
  try {
    const r = await fetch('https://api.modrinth.com/v2/project/' + slug);
    if (!r.ok) return { slug, error: 'project ' + r.status };
    const p = await r.json();
    await sleep(300);
    const vr = await fetch('https://api.modrinth.com/v2/project/' + slug + '/version?loaders=' + encodeURIComponent(JSON.stringify(['paper', 'spigot', 'purpur', 'bukkit', 'fabric', 'quilt', 'forge', 'neoforge'])) + '&limit=1');
    let versions = [];
    if (vr.ok) versions = await vr.json();
    if (!versions.length) {
      await sleep(300);
      const vr2 = await fetch('https://api.modrinth.com/v2/project/' + slug + '/version?limit=1');
      if (vr2.ok) versions = await vr2.json();
    }
    const v = versions[0] || null;
    const file = v && v.files && v.files[0];
    return {
      slug: p.slug, title: p.title, description: p.description, body: (p.body || '').slice(0, 1200),
      project_type: p.project_type, categories: p.categories, loaders: p.loaders,
      game_versions: (p.game_versions || []).slice(0, 6),
      downloads: p.downloads, followers: p.followers, icon_url: p.icon_url,
      license: p.license && p.license.id, team: p.team,
      source_url: p.source_url, issues_url: p.issues_url,
      date_created: p.date_created, date_modified: p.date_modified,
      featured_gallery: (p.featured_gallery || []).slice(0, 3),
      version: v && { name: v.name, version_number: v.version_number, game_versions: v.game_versions, loaders: v.loaders, date_published: v.date_published },
      file: file && { filename: file.filename, url: file.url, size: file.size, primary: file.primary },
    };
  } catch (e) { return { slug, error: e.message }; }
}

async function fetchAll() {
  const out = [];
  for (const s of SLUGS) {
    const m = await fetchOne(s);
    out.push(m);
    console.log(m.error ? 'MISS ' + s + ' :: ' + m.error : 'OK   ' + s + ' :: ' + m.title + ' [' + m.project_type + '] file=' + (m.file && m.file.filename));
    await sleep(300);
  }
  require('fs').writeFileSync(require('path').join(__dirname, 'discovery.json'), JSON.stringify(out, null, 2));
  console.log('wrote scripts/discovery.json (' + out.length + ' entries)');
}

if (process.argv[2] === 'fetch') fetchAll();
else search();
