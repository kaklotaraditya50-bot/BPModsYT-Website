/* -------------------------------------------------------------------------- */
/*  npm run sync                                                              */
/*                                                                             */
/*  Pulls the YouTube channel logo + description straight from the channel     */
/*  page and writes them to content/channel.json. Runs automatically before    */
/*  every build, so the logo on the site is always the real one from YouTube.  */
/*  No API key, no cost. If YouTube is unreachable it keeps the last good      */
/*  values, so a build can never fail because of this.                        */
/* -------------------------------------------------------------------------- */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'content', 'channel.json');
const FALLBACK_AVATAR = 'https://www.google.com/s2/favicons?domain=youtube.com&sz=256';

const DEFAULTS = {
  name: 'TRG_Megamii',
  handle: '@trg_megamii',
  url: 'https://www.youtube.com/@trg_megamii',
  avatar: FALLBACK_AVATAR,
  avatar_live: false,
  description: 'Mod showcases, install guides and giveaways — subscribe to support the crew.',
  synced_at: null,
};

function readExisting() {
  try {
    return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(OUT, 'utf8')) };
  } catch (_) {
    return { ...DEFAULTS };
  }
}

const clean = (s) =>
  String(s || '')
    .replace(/\\u0026/g, '&')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"');

async function sync() {
  const previous = readExisting();
  const url = previous.url || DEFAULTS.url;

  try {
    const res = await fetch(url, {
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'accept-language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const html = new TextDecoder('utf-8').decode(await res.arrayBuffer());
    const ogImage = html.match(/<meta property="og:image" content="([^"]+)"/);
    const ogTitle = html.match(/<meta property="og:title" content="([^"]+)"/);
    const ogDesc = html.match(/<meta property="og:description" content="([^"]+)"/);

    const next = {
      ...previous,
      avatar: ogImage && ogImage[1] ? clean(ogImage[1]) : previous.avatar,
      avatar_live: !!(ogImage && ogImage[1]),
      name: ogTitle && ogTitle[1] ? clean(ogTitle[1]).split(' - ')[0].trim() || previous.name : previous.name,
      description:
        ogDesc && ogDesc[1] ? clean(ogDesc[1]).slice(0, 220) : previous.description,
      synced_at: new Date().toISOString(),
    };

    fs.writeFileSync(OUT, JSON.stringify(next, null, 2) + '\n', 'utf8');
    console.log(`channel.json updated — logo from YouTube (${next.avatar_live ? 'live' : 'fallback'})`);
  } catch (e) {
    // Never fail the build over this: keep whatever we already had.
    const keep = previous.synced_at ? previous : { ...DEFAULTS, synced_at: new Date().toISOString() };
    fs.writeFileSync(OUT, JSON.stringify(keep, null, 2) + '\n', 'utf8');
    console.log(`channel.json kept as-is (${e.message}) — using ${keep.avatar_live ? 'live' : 'fallback'} logo`);
  }
}

sync();
