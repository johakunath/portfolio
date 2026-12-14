// Checks the 3D figure and items in the box and on the accessory buttons at desktop and phone size, and
// that the flat pictures stay without WebGL, with reduced motion and when a model is missing.
// Run: node tools/figure/check.mjs [folder for the screenshots]
// Playwright is found as in tools/capture/lib.mjs; needs a real GPU.
import fs from 'node:fs';
import path from 'node:path';
import { serve, launch, sleep, OUT, PORTFOLIO } from '../capture/lib.mjs';

const out = process.argv[2] || OUT;
fs.mkdirSync(out, { recursive: true });
const srv = await serve(PORTFOLIO, 8113);
const { browser: first } = await launch();
const type = first.browserType();
await first.close();
let failed = 0;
const check = (name, ok, info = '') => { if (!ok) failed++; console.log(ok ? 'ok  ' : 'FAIL', name, info); };

async function open(name, { width = 1440, height = 900, dpr = 1, gpu = true, touch = false, motion = 'no-preference', block } = {}) {
  const browser = await type.launch({ channel: 'chromium', args: gpu ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--disable-gpu', '--disable-3d-apis'] });
  const page = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch, reducedMotion: motion })).newPage();
  const errors = [], requests = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text()); });
  page.on('request', (r) => requests.push(r.url().replace(/.*8113\//, '')));
  if (block) await page.route(block, (r) => r.abort());
  await page.goto('http://127.0.0.1:8113/');
  await page.locator('.box-card').scrollIntoViewIfNeeded();
  await sleep(3500);
  const state = await page.evaluate(() => ({
    is3d: document.querySelector('.box-card').classList.contains('has-3d'),
    flat: getComputedStyle(document.querySelector('.box-figure')).opacity,
    canvas: !!document.querySelector('.box-3d'),
    overflow: document.documentElement.scrollWidth - innerWidth,
  }));
  return { name, browser, page, errors, requests, state };
}
const angle = (page) => page.evaluate(() => document.querySelector('.box-card').style.transform);
// Puts the middle of the box at a share of the screen height (0 top, 1 bottom).
const scrollBox = (page, share) => page.evaluate((s) => {
  const r = document.querySelector('.box').getBoundingClientRect();
  document.documentElement.style.scrollBehavior = 'auto';
  scrollTo(0, Math.max(0, scrollY + r.top + r.height / 2 - innerHeight * s));
}, share);

for (const size of [{ name: 'desktop' }, { name: 'phone', width: 390, height: 844, dpr: 2, touch: true }]) {
  const t = await open(size.name, size);
  check(`${t.name}: 3D figure shown`, t.state.is3d && t.state.flat === '0');
  check(`${t.name}: no sideways scrolling`, t.state.overflow <= 0, t.state.overflow);
  await t.page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); }); await sleep(600);
  check(`${t.name}: starts turned right`, parseFloat((await angle(t.page)).slice(8)) >= 8, await angle(t.page));
  await scrollBox(t.page, 0.5); await sleep(600);
  await t.page.screenshot({ path: path.join(out, `${t.name}.png`) });
  const seen = new Set();
  for (const share of [0.85, 0.5, 0.15]) {
    await scrollBox(t.page, share); await sleep(600);
    seen.add(await angle(t.page));
    await t.page.locator('.box').screenshot({ path: path.join(out, `${t.name}-${share * 100}.png`) });
  }
  check(`${t.name}: turns with the scroll`, seen.size >= 2, [...seen].join(' | '));
  if (!size.touch) {
    await scrollBox(t.page, 0.5); await sleep(400);
    const b = await t.page.locator('.box').boundingBox();
    await t.page.mouse.move(b.x + b.width * 0.1, b.y + b.height * 0.1); await sleep(600);
    await t.page.locator('.box').screenshot({ path: path.join(out, `${t.name}-pointer.png`) });
    check(`${t.name}: pointer tilt`, !seen.has(await angle(t.page)), await angle(t.page));
    const far = [];
    for (const [x, y] of [[20, 450], [1420, 450], [700, 20], [700, 880]]) {
      await t.page.mouse.move(x, y); await sleep(500);
      far.push(await angle(t.page));
      await t.page.locator('.box').screenshot({ path: path.join(out, `${t.name}-far-${far.length}.png`) });
    }
    check(`${t.name}: follows the mouse outside the box`, new Set(far).size === 4, far.join(' | '));
  }
  if (size.touch) {
    await scrollBox(t.page, 0.5); await sleep(400);
    const b = await t.page.locator('.box').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2, rest = await angle(t.page);
    const cdp = await t.page.context().newCDPSession(t.page);
    const finger = (type, dx) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: dx === undefined ? [] : [{ x: x + dx, y }] });
    await finger('touchStart', 0);
    for (let i = 1; i <= 10; i++) { await finger('touchMove', i * 10); await sleep(20); }
    const held = await angle(t.page);
    await finger('touchEnd'); await sleep(800);
    check(`${t.name}: a finger turns the box, then it swings back`, held !== rest && await angle(t.page) === rest, `${rest} | ${held}`);
  }
  await t.page.locator('.chips').scrollIntoViewIfNeeded(); await sleep(3500);
  const first = t.page.locator('.chips li').first();
  check(`${t.name}: 3D items on the buttons`, await t.page.locator('.chips .has-3d canvas').count() === 6);
  const still = await first.locator('canvas').evaluate((c) => c.toDataURL());
  if (size.touch) await first.tap(); else { const b = await first.boundingBox(); await t.page.mouse.move(b.x + b.width * 0.9, b.y + b.height * 0.4); }
  await sleep(400);
  check(`${t.name}: item turns on ${size.touch ? 'tap' : 'hover'}`, still !== await first.locator('canvas').evaluate((c) => c.toDataURL()));
  await t.page.locator('.chips').screenshot({ path: path.join(out, `${t.name}-buttons.png`) });
  check(`${t.name}: no console errors`, !t.errors.length, t.errors.join('\n'));
  await t.browser.close();
}

for (const [name, opts, downloads] of [
  ['no WebGL', { gpu: false }, false],
  ['reduced motion', { motion: 'reduce' }, false],
  ['figure missing', { block: '**/figure.glb' }, true],
  ['items missing', { block: '**/items.glb' }, true],
]) {
  const t = await open(name, opts);
  check(`${name}: flat figure stays`, !t.state.is3d && t.state.flat === '1' && !t.state.canvas);
  if (!downloads) {
    check(`${name}: nothing extra downloaded`, !t.requests.some((r) => /glb|three/.test(r)));
    check(`${name}: no console errors`, !t.errors.length, t.errors.join('\n'));
  }
  await t.page.locator('.chips').scrollIntoViewIfNeeded(); await sleep(1500);
  const buttons = await t.page.evaluate(() => [...document.querySelectorAll('.chips img')].every((i) => i.complete && i.naturalWidth && (getComputedStyle(i).visibility === 'visible' || i.closest('.has-3d').querySelector('canvas'))));
  check(`${name}: every button shows its item`, buttons);
  await t.page.locator('.box').scrollIntoViewIfNeeded();
  await t.page.locator('.box').screenshot({ path: path.join(out, `fallback-${name.replace(/ /g, '-')}.png`) });
  await t.browser.close();
}
srv.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
