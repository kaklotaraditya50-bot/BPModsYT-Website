/* 3D rebuild QA: screenshots + a frame-rate probe at desktop and phone sizes,
   against the running dev server.

   usage:  node scripts/shot3d.js
   shots land in .ui/3d-*.png                                        */
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = process.env.CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = process.env.BASE || 'http://localhost:5173';
const OUT = path.join(__dirname, '..', '.ui');

const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 13; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Scrolls the page like a thumb and counts real animation frames. */
async function probeFps(page) {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        let running = true;
        const t0 = performance.now();
        const tick = () => {
          frames += 1;
          if (performance.now() - t0 < 1600) requestAnimationFrame(tick);
          else running = false;
        };
        requestAnimationFrame(tick);

        const step = () => {
          if (!running) return;
          window.scrollBy(0, 26);
          setTimeout(step, 16);
        };
        step();

        setTimeout(() => {
          const elapsed = performance.now() - t0;
          resolve({ fps: Math.round((frames / elapsed) * 1000), frames, elapsed: Math.round(elapsed) });
        }, 2100);
      })
  );
}

async function capture(browser, cfg) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });

  await page.setViewport({
    width: cfg.w,
    height: cfg.h,
    deviceScaleFactor: cfg.dpr,
    isMobile: !!cfg.mobile,
    hasTouch: !!cfg.mobile,
  });
  if (cfg.mobile) await page.setUserAgent(ANDROID_UA);

  // pin the tier via the URL so React renders the matching card count, not just the CSS
  const qs = cfg.perf ? `?perf=${cfg.perf}` : '';
  await page.goto(`${BASE}${cfg.route || '/'}${qs}`, {
    waitUntil: 'networkidle2',
    timeout: 45000,
  });
  await wait(1500);

  const meta = await page.evaluate(() => ({
    perf: document.documentElement.dataset.perf,
    slots: document.querySelectorAll('.scene__slot').length,
    reveal: document.querySelectorAll('.rv').length,
    revealed: document.querySelectorAll('.rv.is-in').length,
    heroGrid: document.querySelector('.hero__grid')
      ? getComputedStyle(document.querySelector('.hero__grid')).display
      : 'n/a',
    scene: document.querySelector('.scene') ? getComputedStyle(document.querySelector('.scene')).opacity : 'n/a',
  }));

  const files = [];
  const top = path.join(OUT, `${cfg.name}.png`);
  await page.screenshot({ path: top });
  files.push(top);

  // the product shelf: park the cursor on the right-hand card so the lift,
  // the tag and the specular pass are all mid-flight when the shutter lands
  if (!cfg.mobile && !cfg.route) {
    await page.mouse.move(Math.round(cfg.w * 0.86), Math.round(cfg.h * 0.42), { steps: 12 });
    await wait(760);
    const lifted = await page.evaluate(() => ({
      act: getComputedStyle(document.querySelector('.scene__stage') || document.body).getPropertyValue('--act').trim(),
      on: [...document.querySelectorAll('.scene__slot')].filter(
        (s) => s.style.getPropertyValue('--on') === '1'
      ).length,
      // the tag of the LIFTED card, not merely the first one in the DOM
      tag: [...document.querySelectorAll('.scene__tag')].filter(
        (t) => parseFloat(getComputedStyle(t).opacity) > 0.5
      ).length,
    }));
    meta.shelf = lifted;
    const shelf = path.join(OUT, `${cfg.name}-shelf.png`);
    await page.screenshot({ path: shelf });
    files.push(shelf);
    await page.mouse.move(Math.round(cfg.w * 0.5), Math.round(cfg.h * 0.5));
    await wait(420);
  }

  // mid-hero: the fan pushed forward by `--sp`, before the stage fades out
  await page.evaluate(() => window.scrollTo(0, Math.round(window.innerHeight * 0.32)));
  await wait(700);
  const heroMid = path.join(OUT, `${cfg.name}-heromid.png`);
  await page.screenshot({ path: heroMid });
  files.push(heroMid);

  // settled, mid-page: the hero depth on the way out and the reveals in place
  await page.evaluate(() => window.scrollTo(0, Math.round(window.innerHeight * 0.75)));
  await wait(1400);
  const mid = path.join(OUT, `${cfg.name}-scrolled.png`);
  await page.screenshot({ path: mid });
  files.push(mid);

  const fps = await probeFps(page);
  await page.evaluate(() => window.scrollTo(0, 0));

  await page.close();
  return { name: cfg.name, meta, fps, errors, files };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
  });

  const results = [];
  results.push(await capture(browser, { name: '3d-desktop', w: 1440, h: 900, dpr: 2 }));
  results.push(await capture(browser, { name: '3d-desktop-high', w: 1440, h: 900, dpr: 2, perf: 'high' }));
  results.push(await capture(browser, { name: '3d-phone', w: 390, h: 844, dpr: 3, mobile: true }));
  results.push(await capture(browser, { name: '3d-phone-low', w: 390, h: 844, dpr: 3, mobile: true, perf: 'low' }));

  // inner pages: reveals + tilt on the grids, at both sizes
  results.push(await capture(browser, { name: '3d-browse', w: 1440, h: 900, dpr: 2, route: '/mods' }));
  results.push(await capture(browser, { name: '3d-mod', w: 1440, h: 900, dpr: 2, route: '/mod/geyser' }));
  results.push(await capture(browser, { name: '3d-support', w: 1440, h: 900, dpr: 2, route: '/support' }));
  results.push(await capture(browser, { name: '3d-browse-phone', w: 390, h: 844, dpr: 3, mobile: true, route: '/mods' }));

  await browser.close();
  console.log(JSON.stringify(results, null, 2));
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
