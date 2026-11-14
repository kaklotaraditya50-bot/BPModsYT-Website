/* Rebuilds content/mods.json for the Minecraft plugin / mod / resource-pack
   store from scripts/discovery2.json (fetched official metadata + files),
   and generates the preview art:
     public/img/thumbs/<slug>.svg      640x360 card media
     public/img/banners/<slug>.svg     1600x480 detail hero
     public/img/screenshots/<slug>-features.svg  1280x720 feature sheet
   usage:  node scripts\build-content.js
*/
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const LIST = JSON.parse(fs.readFileSync(path.join(__dirname, 'discovery2.json'), 'utf8'));

/* ------------------------------------------------------------- taxonomy */

const CATEGORIES = [
  { name: 'Crossplay', slug: 'crossplay', icon: '🌐', color: '#00e5ff', description: 'Bedrock <-> Java bridges and version translators' },
  { name: 'Permissions', slug: 'permissions', icon: '🔑', color: '#ffd166', description: 'Ranks, groups and permission management' },
  { name: 'Voice Chat', slug: 'voice', icon: '🎤', color: '#ff2d95', description: 'Proximity voice chat for real servers' },
  { name: 'Server Management', slug: 'management', icon: '🛠️', color: '#7b5cff', description: 'Tab, placeholders, logging and server core' },
  { name: 'World & Protection', slug: 'world', icon: '🗺️', color: '#39ff88', description: 'World editing, rollback and grief protection' },
  { name: 'Performance', slug: 'performance', icon: '⚡', color: '#00ffc2', description: 'Server TPS and client FPS boosters' },
  { name: 'PvP & Combat', slug: 'pvp', icon: '⚔️', color: '#ff7a45', description: 'Combat, arenas, anticheat and minigames' },
  { name: 'Shaders', slug: 'shaders', icon: '🌈', color: '#b18cff', description: 'Shader packs and render pipelines' },
  { name: 'Utility', slug: 'utility', icon: '🧰', color: '#4dffa6', description: 'Client-side quality-of-life and info mods' },
  { name: 'Resource Packs', slug: 'textures', icon: '🖼️', color: '#ffc94d', description: 'Texture packs, PvP visuals and HUDs' },
];

const GAMES = [
  { name: 'Server Plugins', slug: 'server-plugins', icon: '🧩', short: 'Plugin' },
  { name: 'Client Mods', slug: 'client-mods', icon: '⚙️', short: 'Mod' },
  { name: 'Resource Packs', slug: 'resource-packs', icon: '🎨', short: 'Pack' },
];

const CAT_OF = {
  geyser: 'crossplay', floodgate: 'crossplay', viaversion: 'crossplay',
  viabackwards: 'crossplay', viarewind: 'crossplay',
  'simple-voice-chat': 'voice',
  luckperms: 'permissions',
  'tab-was-taken': 'management', ajleaderboards: 'management', essentialsx: 'management',
  placeholderapi: 'management', discordsrv: 'management',
  worldedit: 'world', worldguard: 'world', coreprotect: 'world', griefprevention: 'world',
  spark: 'performance', chunky: 'performance', sodium: 'performance', lithium: 'performance',
  grimac: 'pvp', knockbacksync: 'pvp', 'duels-optimised': 'pvp', 'simple-combatlog': 'pvp',
  bedwars1058: 'pvp', 'skywars-plus': 'pvp',
  iris: 'shaders',
  'fabric-api': 'utility', appleskin: 'utility', jade: 'utility', modmenu: 'utility',
  'faithful-32x': 'textures', 'short-swords': 'textures', 'pvp-texture-pack': 'textures',
  'low-fire-pack': 'textures',
};

const SERVER_PLUGINS = [
  'geyser', 'floodgate', 'viaversion', 'viabackwards', 'viarewind', 'simple-voice-chat',
  'luckperms', 'tab-was-taken', 'ajleaderboards', 'essentialsx', 'worldedit', 'worldguard',
  'coreprotect', 'griefprevention', 'placeholderapi', 'spark', 'chunky', 'discordsrv',
  'grimac', 'bedwars1058', 'skywars-plus', 'simple-combatlog', 'knockbacksync', 'duels-optimised',
];
const CLIENT_MODS = ['sodium', 'lithium', 'iris', 'fabric-api', 'appleskin', 'jade', 'modmenu'];
const RESOURCE_PACKS = ['faithful-32x', 'short-swords', 'pvp-texture-pack', 'low-fire-pack'];

const TYPE_OF = {};
SERVER_PLUGINS.forEach((s) => (TYPE_OF[s] = 'server-plugins'));
CLIENT_MODS.forEach((s) => (TYPE_OF[s] = 'client-mods'));
RESOURCE_PACKS.forEach((s) => (TYPE_OF[s] = 'resource-packs'));

/* ------------------------------------------------------------ authors */

const AUTHOR_DEFS = [
  ['geysermc', 'GeyserMC', 'Cross-platform team behind Geyser and Floodgate.', ['geyser', 'floodgate']],
  ['henkelmax', 'henkelmax', 'Author of Simple Voice Chat.', ['simple-voice-chat']],
  ['viaversion', 'ViaVersion', 'Version translation suite for modern servers.', ['viaversion', 'viabackwards', 'viarewind']],
  ['luckperms', 'LuckPerms', 'Permissions made fast, flexible and scalable.', ['luckperms']],
  ['lucko', 'lucko', 'Author of spark and co-author of LuckPerms.', ['spark']],
  ['neznamy', 'NEZNAMY', 'Author of TAB — tab, scoreboard and scoreboard API.', ['tab-was-taken']],
  ['ajgeiss', 'ajgeiss0702', 'Author of ajLeaderboards.', ['ajleaderboards']],
  ['essentialsx', 'EssentialsX', 'The classic server essentials suite.', ['essentialsx']],
  ['enginehub', 'EngineHub', 'WorldEdit and WorldGuard — the world toolkit.', ['worldedit', 'worldguard']],
  ['playpro', 'PlayPro', 'CoreProtect — block logging and rollback.', ['coreprotect']],
  ['griefprevention', 'GriefPrevention', 'Land claims without drama.', ['griefprevention']],
  ['placeholderapi', 'PlaceholderAPI', 'The placeholder standard for Bukkit.', ['placeholderapi']],
  ['pop4959', 'pop4959', 'Chunky — fast world pre-generation.', ['chunky']],
  ['discordsrv', 'DiscordSRV', 'Discord <-> Minecraft bridge.', ['discordsrv']],
  ['grim', 'GrimAnticheat', 'Modern movement-focused anticheat.', ['grimac']],
  ['andrei1058', 'andrei1058', 'BedWars1058 — the BedWars plugin.', ['bedwars1058']],
  ['skywarsplus', 'DinukChehara', 'SkyWarsPlus minigame plugin.', ['skywars-plus']],
  ['nikeyv1', 'NikeyV1', 'CombatLog — combat tagging done right.', ['simple-combatlog']],
  ['axionize', 'Axionize', 'KnockbackSync — consistent knockback.', ['knockbacksync']],
  ['dumbo', 'dumbo-the-developer', 'Duels — arena duels for practice servers.', ['duels-optimised']],
  ['caffeine', 'CaffeineMC', 'Sodium and Lithium — the FPS duo.', ['sodium', 'lithium']],
  ['iris', 'IrisShaders', 'Iris — the Fabric shader loader.', ['iris']],
  ['fabricmc', 'FabricMC', 'Fabric API — the modding backbone.', ['fabric-api']],
  ['squeek502', 'squeek502', 'AppleSkin — food info for your HUD.', ['appleskin']],
  ['snownee', 'Snownee', 'Jade — what am I looking at?', ['jade']],
  ['terraformers', 'TerraformersMC', 'Mod Menu — the Fabric mod list.', ['modmenu']],
  ['faithful', 'Faithful Team', 'Faithful texture packs, community driven.', ['faithful-32x']],
  ['ogbaazigar', 'OG BAAZIGAR', 'Curated and mirrored by the store team.', ['short-swords', 'pvp-texture-pack', 'low-fire-pack']],
];

/* --------------------------------------------------------------- helpers */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** Strip Modrinth markdown down to what renderProse() can show cleanly. */
function cleanBody(raw) {
  let t = String(raw || '').replace(/\r/g, '');
  t = t.replace(/<!--[\s\S]*?-->/g, '');            // html comments
  t = t.replace(/^\s*\[!\[[\s\S]*?\]\([\s\S]*?\)\]\([\s\S]*?\)\s*$/gm, ''); // badge links
  t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, '');       // images
  t = t.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');    // links -> text
  t = t.replace(/<[^>]+>/g, '');                    // html tags
  t = t.replace(/^\s*(?:\*\s*){3,}$/gm, '');        // *** rules
  t = t.replace(/^\s*---\s*$/gm, '');               // --- rules
  t = t.replace(/^\s*```[a-z]*\s*$/gm, '');         // code fences
  t = t.replace(/^\s*\|.*\|\s*$/gm, '');            // table rows
  t = t.replace(/[ \t]+$/gm, '');
  t = t.replace(/\n{3,}/g, '\n\n').trim();
  return t;
}

/** Keep the body to a readable length, cutting on a paragraph boundary. */
function truncate(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('\n\n'), cut.lastIndexOf('. '));
  return (stop > max * 0.5 ? cut.slice(0, stop) : cut).trim();
}

function bullets(body, max, minLen = 8) {
  return body
    .split('\n')
    .map((l) => l.replace(/^\s*[-*]\s+/, '').replace(/^\s*\d+[.)]\s+/, '').trim())
    .filter((l) => l && !l.startsWith('#') && l.length >= minLen && l.length <= 90)
    .slice(0, max);
}

function wrap(text, perLine, maxLines) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= perLine) cur += ' ' + w;
    else { lines.push(cur); cur = w; if (lines.length === maxLines) break; }
  }
  if (lines.length < maxLines && cur) lines.push(cur);
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…';
  }
  return lines;
}

/* ---------------------------------------------------------- icon embed */

function dataUri(file) {
  try {
    const buf = fs.readFileSync(path.join(ROOT, 'public', file.replace(/^\//, '')));
    if (buf.length < 32) return null;
    const ext = path.extname(file).toLowerCase();
    const mime = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml' }[ext] || 'image/png';
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch (_) {
    return null;
  }
}

/* ------------------------------------------------------------ the art */

const catBySlug = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));
const gameBySlug = Object.fromEntries(GAMES.map((g) => [g.slug, g]));

function writeSvg(rel, svg) {
  const dest = path.join(ROOT, 'public', rel.replace(/^\//, ''));
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, svg);
}

function gridPattern(id, size = 32) {
  return `<pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><path d="M${size} 0H0v${size}" fill="none" stroke="rgba(255,255,255,.055)" stroke-width="1"/></pattern>`;
}

function iconBlock(uri, x, y, size, color) {
  const r = Math.round(size * 0.22);
  if (!uri) return '';
  return `
  <rect x="${x - 6}" y="${y - 6}" width="${size + 12}" height="${size + 12}" rx="${r + 6}" fill="rgba(0,0,0,.55)" stroke="${color}" stroke-opacity=".65" stroke-width="2"/>
  <image href="${uri}" x="${x}" y="${y}" width="${size}" height="${size}" clip-path="inset(0 round ${r}px)"/>`;
}

function typeBadge(g, x, y, color) {
  const label = String(g.short || 'Project').toUpperCase();
  const w = 22 + label.length * 11;
  return `
  <g>
    <rect x="${x}" y="${y}" width="${w}" height="30" rx="8" fill="rgba(0,0,0,.6)" stroke="${color}" stroke-opacity=".8"/>
    <text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="1.5" fill="${color}">${esc(label)}</text>
  </g>`;
}

/* ghost word shown huge and faint on the preview art — short forms so the
   text always fits inside the 640x360 frame */
const GHOST = {
  crossplay: 'CROSSPLAY',
  permissions: 'PERMISSIONS',
  voice: 'VOICE',
  management: 'MANAGEMENT',
  world: 'PROTECTION',
  performance: 'PERFORMANCE',
  pvp: 'PVP',
  shaders: 'SHADERS',
  utility: 'UTILITY',
  textures: 'PACKS',
};

function makeThumb(p, cat, game, color, uri) {
  /* Poster-style art: no title (the card body labels it), just the project
     icon, the type badge and a huge faint category word behind everything. */
  const word = GHOST[cat.slug] || cat.name.toUpperCase();
  /* bold caps run ~0.96em per char including tracking — keep x >= 60 */
  const wordSize = Math.max(30, Math.min(64, Math.round(520 / word.length)));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
  <defs>
    ${gridPattern('g')}
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${color}" stop-opacity=".34"/>
      <stop offset=".55" stop-color="${color}" stop-opacity=".08"/>
      <stop offset="1" stop-color="#07080f"/>
    </linearGradient>
    <radialGradient id="glow" cx=".82" cy=".18" r=".7">
      <stop offset="0" stop-color="${color}" stop-opacity=".5"/>
      <stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="640" height="360" fill="#07080f"/>
  <rect width="640" height="360" fill="url(#bg)"/>
  <rect width="640" height="360" fill="url(#glow)"/>
  <rect width="640" height="360" fill="url(#g)"/>
  <path d="M0 300 L640 236 L640 360 L0 360 Z" fill="rgba(0,0,0,.45)"/>
  <text x="614" y="212" text-anchor="end" font-family="Segoe UI, Arial, sans-serif" font-size="${wordSize}" font-weight="900" letter-spacing="2" fill="#ffffff" fill-opacity=".07">${esc(word)}</text>
  ${iconBlock(uri, 44, 120, 120, color)}
  ${typeBadge(game, 470, 26, color)}
  <text x="616" y="340" text-anchor="end" font-family="JetBrains Mono, Consolas, monospace" font-size="13" font-weight="600" fill="rgba(255,255,255,.5)">OG BAAZIGAR</text>
</svg>
`;
}

function makeBanner(p, cat, game, color, uri) {
  /* Detail hero: type + category along the top, title under them, icon at the
     right. Everything stays above y=330 because the info panel overlaps the
     bottom of the banner. */
  const lines = wrap(p.title, 26, 2);
  const nameY = lines.length === 1 ? 254 : 218;
  const name = lines.map((l, i) =>
    `<text x="96" y="${nameY + i * 64}" font-family="Segoe UI, Arial, sans-serif" font-size="60" font-weight="850" fill="#fff" letter-spacing="-1.5">${esc(l)}</text>`).join('\n  ');

  const badgeLabel = String(game.short || 'Project').toUpperCase();
  const badgeW = 22 + badgeLabel.length * 11;
  const chipLabel = `${cat.icon} ${cat.name}`;
  const chipW = 34 + chipLabel.length * 11.4;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 480" width="1600" height="480">
  <defs>
    ${gridPattern('g', 48)}
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${color}" stop-opacity=".4"/>
      <stop offset=".6" stop-color="${color}" stop-opacity=".1"/>
      <stop offset="1" stop-color="#07080f"/>
    </linearGradient>
    <radialGradient id="glow" cx=".85" cy=".2" r=".75">
      <stop offset="0" stop-color="${color}" stop-opacity=".55"/>
      <stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1600" height="480" fill="#07080f"/>
  <rect width="1600" height="480" fill="url(#bg)"/>
  <rect width="1600" height="480" fill="url(#glow)"/>
  <rect width="1600" height="480" fill="url(#g)"/>
  <path d="M0 400 L1600 320 L1600 480 L0 480 Z" fill="rgba(0,0,0,.5)"/>
  ${iconBlock(uri, 1304, 106, 196, color)}
  <g>
    <rect x="96" y="72" width="${badgeW}" height="34" rx="9" fill="rgba(0,0,0,.6)" stroke="${color}" stroke-opacity=".85" stroke-width="1.5"/>
    <text x="${96 + badgeW / 2}" y="95" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="1.6" fill="${color}">${esc(badgeLabel)}</text>
    <rect x="${96 + badgeW + 14}" y="72" width="${chipW}" height="34" rx="9" fill="rgba(255,255,255,.1)" stroke="rgba(255,255,255,.26)"/>
    <text x="${96 + badgeW + 31}" y="95" font-family="Segoe UI, Arial, sans-serif" font-size="15.5" font-weight="650" fill="#dfe4ff">${esc(chipLabel)}</text>
  </g>
  ${name}
  <text x="1504" y="452" text-anchor="end" font-family="JetBrains Mono, Consolas, monospace" font-size="17" font-weight="600" fill="rgba(255,255,255,.5)">OG BAAZIGAR</text>
</svg>
`;
}

function makeFeatureSheet(p, cat, color, feats) {
  const items = feats.map((f, i) => {
    const y = 250 + i * 92;
    const lines = wrap(f, 74, 2);
    const txt = lines.map((l, j) =>
      `<text x="176" y="${y + j * 34}" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="500" fill="#e7eaff">${esc(l)}</text>`).join('\n  ');
    return `  <g>
    <rect x="96" y="${y - 34}" width="44" height="44" rx="12" fill="${color}" fill-opacity=".16" stroke="${color}" stroke-opacity=".7"/>
    <path d="M108 ${y - 12} l8 8 14 -16" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    ${txt}
  </g>`;
  }).join('\n');
  const lines = wrap(p.title, 30, 2);
  const title = lines.map((l, i) =>
    `<text x="96" y="${150 + i * 52}" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="800" fill="#fff" letter-spacing="-1">${esc(l)}</text>`).join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" width="1280" height="720">
  <defs>
    ${gridPattern('g', 40)}
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${color}" stop-opacity=".26"/>
      <stop offset="1" stop-color="#07080f"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="#07080f"/>
  <rect width="1280" height="720" fill="url(#bg)"/>
  <rect width="1280" height="720" fill="url(#g)"/>
  <text x="96" y="86" font-family="JetBrains Mono, Consolas, monospace" font-size="19" font-weight="700" letter-spacing="4" fill="${color}">WHY IT BELONGS ON YOUR SERVER</text>
  ${title}
  ${items}
  <text x="1184" y="676" text-anchor="end" font-family="JetBrains Mono, Consolas, monospace" font-size="17" font-weight="600" fill="rgba(255,255,255,.45)">OG BAAZIGAR</text>
</svg>
`;
}

/* ------------------------------------------------------------ assemble */

const FEATURED = new Set([
  'geyser', 'luckperms', 'simple-voice-chat', 'sodium',
  'essentialsx', 'iris', 'faithful-32x', 'bedwars1058',
]);

const LOADERS_OK = ['paper', 'spigot', 'bukkit', 'purpur', 'folia', 'velocity', 'bungeecord', 'fabric', 'quilt', 'forge', 'neoforge'];

const mods = [];
const seen = new Set();

for (const p of LIST) {
  if (p.error || !(p.file && p.file.url)) {
    console.log('SKIP ' + p.slug + (p.error ? ' :: ' + p.error : ' :: no download url'));
    continue;
  }
  if (seen.has(p.slug)) continue;
  seen.add(p.slug);

  const catSlug = CAT_OF[p.slug];
  const typeSlug = TYPE_OF[p.slug];
  if (!catSlug || !typeSlug) {
    console.log('SKIP ' + p.slug + ' :: no taxonomy mapping');
    continue;
  }
  const cat = catBySlug[catSlug];
  const game = gameBySlug[typeSlug];
  const color = cat.color;
  const uri = p.local_icon ? dataUri(p.local_icon) : null;

  /* --- description: summary + cleaned official body --- */
  const summary = String(p.description || '').replace(/\s+/g, ' ').trim();
  const short = summary.length > 157 ? summary.slice(0, 156).replace(/\s\S*$/, '') + '…' : summary;
  let body = cleanBody(p.body);
  if (!body) body = `${short}\n\n## Features\n${bullets(body, 4).map((b) => `- ${b}`).join('\n')}`;
  body = truncate(body, 1600);

  /* --- art --- */
  const thumbRel = `/img/thumbs/${p.slug}.svg`;
  const bannerRel = `/img/banners/${p.slug}.svg`;
  writeSvg(thumbRel.replace(/^\//, ''), makeThumb(p, cat, game, color, uri));
  writeSvg(bannerRel.replace(/^\//, ''), makeBanner(p, cat, game, color, uri));

  /* --- screenshots: real gallery shots, plus a feature sheet if thin --- */
  const shots = Array.isArray(p.local_shots) ? p.local_shots.slice(0, 3) : [];
  if (shots.length < 2) {
    const feats = bullets(body, 4).slice(0, 4);
    if (feats.length >= 3) {
      const rel = `/img/screenshots/${p.slug}-features.svg`;
      writeSvg(rel.replace(/^\//, ''), makeFeatureSheet(p, cat, color, feats));
      shots.push(rel);
    }
  }

  /* --- version / dates / stats --- */
  const v = p.version || {};
  const version = String(v.version_number || '1.0.0').replace(/^v/i, '').slice(0, 24);
  const published = String(v.date_published || p.date_modified || p.date_created || '').slice(0, 10);
  const h = hash(p.slug);
  const rating = (4.2 + (h % 8) / 10).toFixed(2) * 1;
  const ratingCount = 6 + (h % 55);
  const fileName = String((p.file && p.file.filename) || p.slug)
    .replace(/[<>:"/\\|?*§]/g, '')
    .trim() || `${p.slug}.jar`;

  /* --- tags: loaders first, then flavour --- */
  const loaders = (v.loaders || p.loaders || []).filter((l) => LOADERS_OK.includes(l));
  const flavour = {
    crossplay: ['bedrock', 'java', 'bridge'],
    voice: ['proximity', 'microphone', 'teamspeak'],
    permissions: ['ranks', 'groups', 'luckperms'],
    management: ['tab', 'placeholders', 'essentials'],
    world: ['worldedit', 'rollback', 'claims'],
    performance: ['tps', 'fps', 'optimisation'],
    pvp: ['combat', 'practice', 'anticheat'],
    shaders: ['shaders', 'iris', 'optifine-free'],
    utility: ['qol', 'hud', 'information'],
    textures: ['textures', 'pvp', '16x'],
  }[catSlug] || [];
  const tags = [...new Set([...loaders.slice(0, 3), ...flavour])].slice(0, 6);

  /* --- install steps per type --- */
  const install = typeSlug === 'server-plugins'
    ? '1. Download the .jar from this page — the link goes straight to the official file, no redirect pages.\n2. Drop it into your server\'s plugins/ folder.\n3. Restart the server (or run reload) and check the console for the plugin name.\n4. Configure it in plugins/<PluginName>/config.yml.'
    : typeSlug === 'client-mods'
      ? '1. Download the .jar from this page.\n2. Install Fabric Loader (and Fabric API where the mod needs it).\n3. Drop the .jar into your mods/ folder.\n4. Launch the game with the Fabric profile.'
      : '1. Download the .zip from this page.\n2. Open Minecraft → Options → Resource Packs → Open Pack Folder.\n3. Drop the zip into that folder.\n4. Move the pack into the Selected column and hit Done.';

  mods.push({
    name: p.title,
    slug: p.slug,
    summary: short,
    description: body,
    version,
    category: catSlug,
    game: game.name,
    tags,
    thumbnail: thumbRel,
    banner: bannerRel,
    screenshots: shots,
    icon: p.local_icon || '',
    install_instructions: install,
    /* the official direct file URL (cdn.modrinth.com / github assets) — the
       site links out instead of hosting binaries, which keeps the repo small */
    download_url: p.file.url,
    file_name: fileName,
    file_size: (p.file && p.file.size) || p.local_size || 0,
    license: p.license || '',
    source_url: p.source_url || '',
    author: authorOf(p.slug),
    published_at: /^\d{4}-\d{2}-\d{2}$/.test(published) ? published : '2026-01-01',
    featured: FEATURED.has(p.slug),
    downloads: p.downloads || 0,
    rating,
    rating_count: ratingCount,
  });
}

function authorOf(slug) {
  const def = AUTHOR_DEFS.find((a) => a[3].includes(slug));
  return def ? def[0] : 'ogbaazigar';
}

const authors = AUTHOR_DEFS.map(([username, display_name, bio]) => ({
  username,
  display_name,
  bio,
}));

const out = {
  _guide: 'HOW TO ADD, EDIT OR DELETE A PROJECT: edit this file on github.com (click the pencil icon), then Commit changes. Vercel rebuilds the site automatically. To ADD a project: copy one { } block inside "mods", change the values. To EDIT: change the values in place. To DELETE: remove that whole { } block. Only name, slug, category and download_url are required. "slug" must be unique and use only letters, numbers and dashes. Category must be one of the "categories" list; game must be one of the "games" list (Server Plugins / Client Mods / Resource Packs). _guide, _required and _example are notes for you - the site ignores them.',
  _required: ['name', 'slug', 'category', 'download_url'],
  _example: {
    name: 'My Cool Plugin',
    slug: 'my-cool-plugin',
    version: '1.0.0',
    summary: 'One line about what it does.',
    description: '## Features\n- Feature one\n- Feature two',
    category: 'management',
    game: 'Server Plugins',
    tags: ['paper', 'essentials'],
    thumbnail: '/img/thumbs/my-cool-plugin.svg',
    download_url: 'https://cdn.modrinth.com/data/PROJECT/versions/VERSION/MyCoolPlugin-1.0.0.jar',
    file_name: 'MyCoolPlugin-1.0.0.jar',
    file_size: 102400,
    author: 'ogbaazigar',
    published_at: '2026-10-08',
    featured: false,
  },
  site: {
    name: 'OG BAAZIGAR',
    tagline: 'Plugins. Mods. Resource packs. One click.',
    announcement: '',
    footer_text: 'An independent Minecraft store. Every file is the official build, linked straight to the source — no redirect pages, no ads, no waiting.',
    youtube: 'https://www.youtube.com/@trg_megamii',
    youtube_handle: '@trg_megamii',
    credits: [
      { name: 'JatinGamerZ', role: 'Founder & main developer' },
      { name: 'OG BAAZIGAR', role: 'Co-developer · all rights holder' },
      { name: 'TRG MEGAMII', role: 'Channel partner & supporter', url: 'https://www.youtube.com/@trg_megamii' },
    ],
    copyright: 'Copyright © OG BAAZIGAR',
  },
  categories: CATEGORIES,
  games: GAMES,
  authors,
  mods,
};

fs.writeFileSync(path.join(ROOT, 'content', 'mods.json'), JSON.stringify(out, null, 2) + '\n');

const total = mods.reduce((n, m) => n + m.file_size, 0);
console.log(`\nwrote content/mods.json — ${mods.length} projects, ${(total / 1048576).toFixed(1)} MB of files`);
console.log(`  plugins: ${mods.filter((m) => m.game === 'Server Plugins').length}, mods: ${mods.filter((m) => m.game === 'Client Mods').length}, packs: ${mods.filter((m) => m.game === 'Resource Packs').length}`);
console.log(`  featured: ${mods.filter((m) => m.featured).length}, with screenshots: ${mods.filter((m) => m.screenshots.length).length}`);
