// Utility Tracker (private repo): the overview page with our own meter readings from the snapshot in
// the repo, no database. Verlauf and Jahre name the streets of both flats in their legends: they stay
// out of frame, and every step checks the visible text for them. In the browser only, the two notes
// above the page ("Letzte Ablesung ...", "Snapshot aus dem Google Sheet ...") are hidden: they are
// about this capture setup, not the app. Starts the app's own dev server. Run: node utility.mjs
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { launch, recorder, still, sleep, repoDir } from './lib.mjs';
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', '8114', '--strictPort', '--host', '127.0.0.1'],
  { cwd: repoDir('Utility-Tracker'), env: { ...process.env, APP_PASSCODE: 'capture', DATABASE_URL: '' } });
await sleep(5000);
const { browser, page } = await launch();
await page.addInitScript(() => {
  localStorage.setItem('energiemonitor-passcode', 'capture');
  addEventListener('DOMContentLoaded', () => document.head.insertAdjacentHTML('beforeend', '<style>main > .note { display: none !important }</style>'));
});
// The flats' names come from the private repo's own config, so they never appear in this public repo.
const { APARTMENTS } = await import(pathToFileURL(repoDir('Utility-Tracker', 'src/config.js')).href);
const streets = Object.values(APARTMENTS).map(a => a.name.split(/\s/)[0].slice(0, 7).toLowerCase());
if (streets.length < 2 || streets.some(s => s.length < 5)) { console.log('Flat names not found in the config'); process.exit(1); }
async function guard(step) {
  const t = (await page.evaluate(() => document.body.innerText)).toLowerCase();
  if (streets.some(s => t.includes(s))) { console.log('STREET NAME on page at', step); process.exit(1); }
}
await page.goto('http://127.0.0.1:8114/#/'); await sleep(3500); await guard('start');
const year = y => page.locator('button', { hasText: new RegExp(`^${y}$`) }).first().click();
const rec = await recorder(page); await rec.start(); await sleep(800);
await year(2024); await sleep(1300); await guard('2024');
await year(2025); await sleep(1300); await guard('2025');
for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 70); await sleep(60); }
await sleep(900); await guard('scroll');
await page.mouse.move(127, 420); await sleep(400);
for (let x = 127; x <= 820; x += 30) { await page.mouse.move(x, 420); await sleep(70); }
await sleep(600); await guard('tooltip');
// Still: the end of the clip, 2025 heating per month with the November tooltip.
await guard('still'); await still(page, 'utility');
console.log('end', rec.mark());
await rec.stop('utility', { from: 0.4, len: 7.5 });
await browser.close(); vite.kill();
