/* Headless UI smoke: serves the production build exactly like Vercel does
   (static files first, then an SPA rewrite to index.html) and reports
   console/page errors plus a text snippet per route.

   usage:  npm run check:ui                       (against the local dist/ build)
           BASE=https://example.com npm run check:ui   (against a deployed site)
   screenshots land in .ui/                                                    */
const puppeteer = require('puppeteer-core');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const CHROME =
  process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.join(ROOT, '.ui');
let SHOTS = OUT;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.zip': 'application/zip',
  '.txt': 'text/plain; charset=utf-8',
};

/** Mirrors vercel.json: filesystem first, everything else -> index.html */
function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      let file = path.join(root, url);
      if (!file.startsWith(root)) {
        res.writeHead(403).end('forbidden');
        return;
      }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file)) file = path.join(root, 'index.html');
      const ext = path.extname(file).toLowerCase();
      res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

const ROUTES = [
  ['/', 'home'],
  ['/mods', 'browse'],
  ['/mods?sort=downloads', 'browse-downloads'],
  ['/mods?category=crossplay', 'browse-category'],
  ['/search?q=shader', 'search'],
  ['/mod/geyser', 'mod-detail'],
  ['/mod/does-not-exist', 'mod-missing'],
  ['/u/viaversion', 'author'],
  ['/category/crossplay', 'category-route'],
  ['/support', 'support'],
  ['/nope-not-a-page', '404'],
];

(async () => {
  // BASE=https://... skips the local server and runs the same checks
  // against a site that is already deployed.
  const REMOTE = process.env.BASE ? process.env.BASE.replace(/\/+$/, '') : null;
  let server = null;

  if (!REMOTE) {
    if (!fs.existsSync(path.join(DIST, 'index.html'))) {
      console.error('dist/index.html not found — run "npm run build" first.');
      process.exit(2);
    }
    ({ server } = await serve(DIST));
  }

  fs.mkdirSync(OUT, { recursive: true });
  const BASE = REMOTE || `http://127.0.0.1:${server.address().port}`;
  // live runs get their own folder so they never clobber local screenshots
  SHOTS = REMOTE ? path.join(OUT, 'live') : OUT;
  fs.mkdirSync(SHOTS, { recursive: true });
  console.log(`checking ${BASE}`);

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--window-size=1440,1000'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000 });
  // The gate test triggers real download clicks — refuse them so a check run
  // never pulls ~50 MB off the Modrinth CDN, and close any _blank tabs.
  const cdp = await page.createCDPSession();
  await cdp.send('Page.setDownloadBehavior', { behavior: 'deny' }).catch(() => {});
  page.on('popup', (p) => p.close().catch(() => {}));
  // headless Chrome reports prefers-reduced-motion: reduce by default, which
  // would hide the animated backdrop from every screenshot. Shoot as a
  // normal-motion user so the screenshots show what people actually see.
  await page.emulateMediaFeatures([
    { name: 'prefers-reduced-motion', value: 'no-preference' },
  ]);

  const errors = [];
  const fail = (tag, msg) => errors.push(`[${tag}] ${msg}`);
  page.on('pageerror', (e) => fail('pageerror', e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') fail('console', m.text());
  });
  page.on('requestfailed', (r) => {
    const u = r.url();
    if (u.startsWith(BASE)) fail('request', `${u} ${(r.failure() || {}).errorText}`);
  });

  const visit = async (route, name) => {
    await page.goto(BASE + route, { waitUntil: 'networkidle2', timeout: 25000 });
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: false });
    const info = await page.evaluate(() => ({
      text: (document.body.innerText || '').replace(/\s+/g, ' ').trim(),
      root: (document.getElementById('root') || {}).childElementCount || 0,
      title: document.title,
      links: document.querySelectorAll('a').length,
    }));
    const head = info.text.slice(0, 100);
    const ok = info.root > 0 && info.text.length > 40;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(18)} root=${info.root} links=${info.links} chars=${info.text.length} :: ${head}`);
    if (!ok) fail('empty', `${route} rendered nothing`);
    return info;
  };

  console.log('\n== routes ==');
  for (const [route, name] of ROUTES) await visit(route, name);

  console.log('\n== spa navigation ==');
  await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
  const startUrl = page.url();
  await page.click('a[href^="/mod/"]');
  await new Promise((r) => setTimeout(r, 700));
  const afterCard = page.url();
  const detailOk = afterCard !== startUrl && afterCard.includes('/mod/');
  console.log(`${detailOk ? 'ok  ' : 'FAIL'} card -> mod detail  ${afterCard.replace(BASE, '')}`);
  if (!detailOk) fail('spa', 'clicking a mod card did not navigate');
  await page.screenshot({ path: path.join(SHOTS, 'spa-mod-detail.png') });

  console.log('\n== downloads ==');
  const hrefs = await page.evaluate(() =>
    [...document.querySelectorAll('a')]
      .map((a) => a.getAttribute('href') || '')
      .filter((h) => /^(https?:\/\/|\/files\/)/i.test(h) && /\.(jar|zip|tar\.gz|7z|rar|mcpack|mcaddon)([?#]|$)/i.test(h))
  );
  console.log(`${hrefs.length ? 'ok  ' : 'FAIL'} direct download links on detail page: ${hrefs.length}`);
  if (!hrefs.length) fail('download', 'no direct file download link found on a mod page');
  else {
    const url = hrefs[0];
    try {
      /* HEAD first; some CDNs refuse it, so fall back to a 1-byte range GET */
      let r = await fetch(url, { method: 'HEAD', redirect: 'follow' });
      if (!r.ok) r = await fetch(url, { method: 'GET', headers: { Range: 'bytes=0-0' }, redirect: 'follow' });
      try {
        if (r.body) await r.body.cancel();
      } catch (_) {}
      if (r.ok || r.status === 206) console.log(`ok   first file reachable: ${url}`);
      else fail('download', `${url} -> HTTP ${r.status}`);
    } catch (e) {
      console.log(`skip reachability (no network?): ${e.message}`);
    }
  }

  console.log('\n== subscribe gate ==');
  await page.goto(BASE + '/mod/geyser', { waitUntil: 'networkidle2' });
  await page.evaluate(() => localStorage.removeItem('ogbaazigar_subscribed'));
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 400));
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find((x) =>
      /\.(jar|zip|tar\.gz|7z|rar|mcpack|mcaddon)([?#]|$)/i.test(x.getAttribute('href') || '')
    );
    if (a) a.click();
  });
  await new Promise((r) => setTimeout(r, 700));
  const gate = await page.evaluate(() => {
    const m = document.querySelector('.modal');
    return { open: !!m, text: m ? m.innerText.replace(/\s+/g, ' ').trim().slice(0, 110) : '' };
  });
  console.log(`${gate.open ? 'ok  ' : 'FAIL'} first download opens the gate :: ${gate.text}`);
  if (!gate.open) fail('gate', 'first download did not open the subscribe gate');
  await page.screenshot({ path: path.join(SHOTS, 'subscribe-gate.png') });

  const confirmed = await page.evaluate(async () => {
    const btn = [...document.querySelectorAll('.modal__foot button')].find((b) => /subscribed/i.test(b.textContent));
    if (!btn) return { clicked: false };
    btn.click();
    await new Promise((r) => setTimeout(r, 600));
    const before = document.querySelectorAll('.modal').length;
    const again = [...document.querySelectorAll('a')].find((x) =>
      /\.(jar|zip|tar\.gz|7z|rar|mcpack|mcaddon)([?#]|$)/i.test(x.getAttribute('href') || '')
    );
    if (again) again.click();
    await new Promise((r) => setTimeout(r, 600));
    return {
      clicked: true,
      flag: localStorage.getItem('ogbaazigar_subscribed'),
      modalAfterConfirm: before,
      modalOnSecond: document.querySelectorAll('.modal').length,
    };
  });
  const gateOk =
    confirmed.clicked && confirmed.flag === '1' && confirmed.modalOnSecond === 0;
  console.log(
    `${gateOk ? 'ok  ' : 'FAIL'} confirmed once -> flag=${confirmed.flag} modal(first)=${confirmed.modalAfterConfirm} modal(second)=${confirmed.modalOnSecond}`,
  );
  if (!gateOk) fail('gate', `subscribe gate did not stick: ${JSON.stringify(confirmed)}`);

  console.log('\n== filters actually filter ==');
  // Author filtering compares against the NORMALISED author object; this
  // regression used to silently show 0 mods on /u/<username>.
  const counts = {};
  for (const [route, name] of [
    ['/u/viaversion', 'author'],
    ['/mods?category=crossplay', 'browse-category'],
    ['/search?q=shader', 'search'],
  ]) {
    await page.goto(BASE + route, { waitUntil: 'networkidle2' });
    counts[name] = await page.evaluate(() => {
      const m = (document.body.innerText || '').match(/(\d+)\s+projects?\s+found/i);
      return m ? Number(m[1]) : -1;
    });
    const ok = counts[name] > 0;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${name.padEnd(16)} -> ${counts[name]} projects found`);
    if (!ok) fail('filter', `${route} returned ${counts[name]} projects`);
  }

  console.log('\n== nav highlights exactly the right item ==');
  // Two nav items used to light up at once because /search also matched /mod/.
  const NAV_ROUTES = [
    ['/', 'Home'],
    ['/mods', 'Store'],
    ['/mod/geyser', 'Store'],
    ['/search', 'Search'],
    ['/support', 'Support'],
    ['/u/viaversion', null], // not a nav destination -> nothing highlighted
    ['/nope-not-a-page', null],
  ];
  for (const [route, want] of NAV_ROUTES) {
    await page.goto(BASE + route, { waitUntil: 'networkidle2' });
    const active = await page.evaluate(() =>
      [...document.querySelectorAll('.nav__link')].filter((a) => a.classList.contains('is-active')).map((a) => a.textContent.trim())
    );
    const ok = want === null ? active.length === 0 : active.length === 1 && active[0] === want;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${route.padEnd(26)} want=${String(want).padEnd(6)} active=${JSON.stringify(active)}`);
    if (!ok) fail('nav', `${route} expected ${String(want)} highlighted, got ${active.join(', ') || 'nothing'}`);
  }

  console.log('\n== footer credits ==');
  await page.goto(BASE + '/', { waitUntil: 'networkidle2' });
  const footer = await page.evaluate(() => (document.querySelector('footer') || {}).innerText || '');
  // case-insensitive: the design uppercases a lot of labels now
  const hay = footer.toLowerCase();
  const credits = ['JatinGamerZ', 'OG BAAZIGAR', 'TRG MEGAMII', 'Copyright'];
  const missing = credits.filter((c) => !hay.includes(c.toLowerCase()));
  console.log(`${missing.length ? 'FAIL' : 'ok  '} credits in footer`);
  if (missing.length) fail('credits', `footer missing: ${missing.join(', ')}`);

  await browser.close();
  if (server) server.close();

  console.log('\n== errors ==');
  if (!errors.length) console.log('none');
  else errors.forEach((e) => console.log('  ' + e));
  console.log(`\n${errors.length} error(s)`);
  process.exit(errors.length ? 1 : 0);
})().catch((e) => {
  console.error('uicheck crashed:', e);
  process.exit(2);
});
