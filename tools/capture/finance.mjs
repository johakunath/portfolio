// Finance dashboard, demo mode only (?demo=1: invented household from site/demo.mjs, never real data).
// Laid out at 1280x800 and drawn at 0.75, like the repo's own demo stills. The page never scrolls, so
// the "Demo-Daten" badge is in every frame; each step checks that. Requests for real data
// (data.json, version.json, /api/) are blocked and stop the run. Run: node finance.mjs
import { serve, launch, recorder, still, sleep, repoDir } from './lib.mjs';
const srv = await serve(repoDir('PersonalFinanceDashboard', 'site'), 8115);
const { browser, page } = await launch({ width: 1280, height: 800, scale: 0.75 });
await page.route(/data\.json|version\.json|\/api\//, r => { console.log('REAL DATA REQUESTED', r.request().url()); process.exit(1); });
async function guard(step) {
  const ok = await page.evaluate(() => {
    const b = document.getElementById('demo-badge'), r = b && b.getBoundingClientRect();
    return !!r && b.checkVisibility() && r.top >= 0 && r.bottom <= innerHeight && /Demo/.test(b.textContent) && scrollY === 0;
  });
  if (!ok) { console.log('DEMO BADGE NOT IN FRAME at', step); process.exit(1); }
}
await page.goto('http://127.0.0.1:8115/?demo=1#t=');
await page.waitForSelector('#dashboard:not([hidden])'); await sleep(1500); await guard('start');
await still(page, 'finance');
const btn = t => page.locator('button', { hasText: new RegExp(`^${t}$`) }).first();
const rec = await recorder(page); await rec.start(); await sleep(700);
// Hover across the months: the tooltip lists the categories.
for (let x = 120; x <= 780; x += 30) { await page.mouse.move(x, 420); await sleep(45); }
await sleep(500); await guard('hover');
await page.mouse.move(1000, 760); await btn('Fix / variabel').click(); await sleep(1400); await guard('fix');
await btn('Einzeln').click(); await sleep(1400); await guard('einzeln');
await btn('Kategorien').click(); await sleep(900);
await btn('ohne').click(); await sleep(1500); await guard('ohne Reisen');
console.log('end', rec.mark());
await rec.stop('finance', { from: 0.3, len: 8 });
await browser.close(); srv.close();
