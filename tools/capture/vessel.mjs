// Vessel (Bottlesort). Build first: npm ci && npx vite build --base ./ in the Bottlesort repo.
// node vessel.mjs           -> lists solution lengths per level
// node vessel.mjs 3 650 0.2 -> plays level 3 off camera, records the last 7 pours until solved
import { serve, launch, recorder, sleep, fps, OUT, repoDir } from './lib.mjs';
const srv = await serve(repoDir('Bottlesort', 'dist'), 8106);
const { browser, page } = await launch();
await page.goto('http://127.0.0.1:8106/'); await page.waitForFunction(() => !!window.__vessel); await sleep(1000);
await page.screenshot({ path: OUT + '/vessel-home.png' });
const sol = page => page.evaluate(async () => (await window.__vessel.requestSolution({ state: window.__vessel.state, frozen: window.__vessel.frozen, budget: 400000 })).solution);
const lv = +(process.argv[2] || 0);
if (!lv) {
  for (let n = 3; n <= 14; n++) { await page.evaluate(n => window.__vessel.loadLevel(n), n); await sleep(300); const s = await sol(page); console.log('level', n, s?.length, await page.evaluate(() => window.__vessel.state.length)); }
} else {
  await page.evaluate(n => window.__vessel.loadLevel(n), lv); await sleep(1500);
  const s = await sol(page);
  console.log('fps', (await fps(page, 1000)).toFixed(0), 'moves', s.length);
  const skip = s.length - 7; for (const m of s.slice(0, skip)) { await page.evaluate(([a, b]) => { window.__vessel.onTap(a); window.__vessel.onTap(b); }, m); await sleep(900); }
  await sleep(1500);
  const rec = await recorder(page); await rec.start(); await sleep(700);
  for (const m of s.slice(skip)) { await page.evaluate(([a, b]) => { window.__vessel.onTap(a); }, m); await sleep(250); await page.evaluate(([a, b]) => { window.__vessel.onTap(b); }, m); await sleep(+process.argv[3] || 700); }
  await sleep(1800);
  console.log('end', rec.mark());
  await rec.stop('vessel', { from: +(process.argv[4] || 0.2), len: 8 });
}
await browser.close(); srv.close();
