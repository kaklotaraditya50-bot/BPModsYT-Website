/* Programmatic visibility QA — answers "is anything blank/hidden?" without pixels.
   usage:  node scripts/verify-visibility.js                                     */
const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = process.env.BASE || 'http://localhost:5173';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const PAGES = [
  { name: 'home-phone', route: '/', w: 390, h: 844, mobile: true },
  { name: 'browse-phone', route: '/mods', w: 390, h: 844, mobile: true },
  { name: 'browse-desktop', route: '/mods', w: 1440, h: 900 },
  { name: 'mod-phone', route: '/mod/geyser', w: 390, h: 844, mobile: true },
  { name: 'support-phone', route: '/support', w: 390, h: 844, mobile: true },
];

/** Walks every .rv/.card/.section and reports anything still invisible after a full scroll-through. */
async function inspect(page) {
  return page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    // scroll through the whole document like a thumb, then return to the top.
    // the bottom is recomputed every step: home grows ~40% while sections and
    // images stream in, so a max captured up-front stops thousands of px short.
    for (let guard = 0; guard < 400; guard++) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      if (y >= max - 4) break;
      window.scrollTo(0, Math.min(y + Math.round(window.innerHeight * 0.6), max));
      await sleep(240);
    }
    window.scrollTo(0, 0);
    await sleep(400);

    const out = { total: 0, hidden: [], zeroSize: [], scrollH: document.documentElement.scrollHeight };
    const nodes = document.querySelectorAll('.rv, .card, .modcard, .section, .scene__slot');
    nodes.forEach((el, i) => {
      out.total += 1;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const cls = (el.className || '').toString().slice(0, 60);
      if (cs.display === 'none' || cs.visibility === 'hidden') return; // legitimately hidden
      // opacity handled by the reveal system — anything left at 0 after scrolling is a bug
      if (parseFloat(cs.opacity) < 0.05) out.hidden.push({ i, cls, op: cs.opacity });
      if (r.width > 0 && r.height > 0 && r.top < window.innerHeight && r.bottom > 0 && cls.includes('rv') && !el.classList.contains('is-in')) {
        out.hidden.push({ i, cls, op: 'in-view-but-not-revealed' });
      }
    });
    return out;
  });
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
  });

  const report = [];
  for (const p of PAGES) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.setViewport({ width: p.w, height: p.h, deviceScaleFactor: 1, isMobile: !!p.mobile, hasTouch: !!p.mobile });
    await page.goto(`${BASE}${p.route}`, { waitUntil: 'networkidle2', timeout: 45000 });
    await wait(1200);
    const res = await inspect(page);
    report.push({ name: p.name, ...res, errors });
    await page.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
