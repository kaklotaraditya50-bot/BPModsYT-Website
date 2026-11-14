/* One-off: screenshot the subscribe gate modal on a mod page.
   usage:  node scripts\gate-shot.js                                              */
const puppeteer = require('puppeteer-core');
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jar': 'application/java-archive',
  '.zip': 'application/zip',
};

function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]);
      let file = path.join(root, url);
      if (!file.startsWith(root)) return res.writeHead(403).end('forbidden');
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file)) file = path.join(root, 'index.html');
      res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

(async () => {
  const { server, port } = await serve(DIST);
  const BASE = `http://127.0.0.1:${port}`;
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--window-size=1440,1100'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1100 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);

  await page.goto(BASE + '/mod/geyser', { waitUntil: 'networkidle2' });
  await page.evaluate(() => localStorage.removeItem('ogbaazigar_subscribed'));
  await page.reload({ waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 500));
  await page.evaluate(() => {
    const a = [...document.querySelectorAll('a')].find((x) => x.getAttribute('download') !== null);
    if (a) a.click();
  });
  await new Promise((r) => setTimeout(r, 1500));

  const info = await page.evaluate(() => {
    const m = document.querySelector('.modal');
    if (!m) return { open: false };
    const r = m.getBoundingClientRect();
    const body = document.querySelector('.modal__body');
    const foot = document.querySelector('.modal__foot');
    const copy = document.querySelector('.gate__copy');
    const cs = (el) => {
      if (!el) return null;
      const s = getComputedStyle(el);
      const b = el.getBoundingClientRect();
      return {
        rect: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)],
        overflow: s.overflow, overflowY: s.overflowY, opacity: s.opacity,
        visibility: s.visibility, transform: s.transform, clipPath: s.clipPath,
        contain: s.contain, position: s.position, display: s.display,
        maxHeight: s.maxHeight, height: s.height,
      };
    };
    const at = (x, y) => {
      const el = document.elementFromPoint(x, y);
      return el ? `${el.tagName}.${el.className}` : null;
    };
    return {
      open: true,
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      bodyH: body ? Math.round(body.getBoundingClientRect().height) : null,
      footH: foot ? Math.round(foot.getBoundingClientRect().height) : null,
      text: m.innerText.replace(/\s+/g, ' ').trim(),
      imgs: [...m.querySelectorAll('img')].map((i) => ({ src: i.currentSrc || i.src, ok: i.naturalWidth > 0 })),
      styles: { modal: cs(m), body: cs(body), copy: cs(copy), foot: cs(foot) },
      hitTest: {
        y450: at(720, 450),
        y560: at(720, 560),
        y700: at(720, 700),
        y850: at(720, 850),
      },
    };
  });
  console.log(JSON.stringify(info, null, 2));

  const chain = await page.evaluate(() => {
    let el = document.querySelector('.modal');
    const out = [];
    while (el && el !== document.documentElement) {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      out.push({
        node: `${el.tagName}.${typeof el.className === 'string' ? el.className : ''}`,
        rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
        rects: el.getClientRects().length,
        pos: s.position, disp: s.display, ov: s.overflow, z: s.zIndex,
        tf: s.transform, filter: s.filter, bf: s.backdropFilter,
        clip: s.clip, contain: s.contain, isolation: s.isolation,
        anim: s.animationName,
      });
      el = el.parentElement;
    }
    return out;
  });
  console.log('ANCESTOR CHAIN:');
  chain.forEach((c) => console.log('  ' + JSON.stringify(c)));
  console.log('modals=', await page.evaluate(() => document.querySelectorAll('.modal').length),
    'backdrops=', await page.evaluate(() => document.querySelectorAll('.modal-backdrop').length),
    'scrollY=', await page.evaluate(() => window.scrollY),
    'vh=', await page.evaluate(() => window.innerHeight));
  await page.screenshot({ path: path.join(ROOT, '.ui', 'gate-full.png') });
  const el = await page.$('.modal');
  if (el) await el.screenshot({ path: path.join(ROOT, '.ui', 'gate-modal.png') });

  /* EXPERIMENT: does dropping backdrop-filter restore the full paint? */
  const exp = await page.evaluate(() => {
    const m = document.querySelector('.modal');
    const b = document.querySelector('.modal-backdrop');
    if (m) m.style.backdropFilter = 'none';
    if (b) b.style.backdropFilter = 'none';
    const at = (y) => {
      const e = document.elementFromPoint(720, y);
      return e ? `${e.tagName}.${e.className}` : null;
    };
    return { y560: at(560), y700: at(700), y850: at(850) };
  });
  console.log('after removing backdrop-filter:', JSON.stringify(exp));
  await new Promise((r) => setTimeout(r, 400));
  const el2 = await page.$('.modal');
  if (el2) await el2.screenshot({ path: path.join(ROOT, '.ui', 'gate-modal-nofilter.png') });
  await page.screenshot({ path: path.join(ROOT, '.ui', 'gate-full-nofilter.png') });

  await browser.close();
  server.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
