// Waermewende Tycoon clip: two buildings near the map centre get a contract, then fast forward.
// Math.random is seeded so the run repeats. Run: node waerme.mjs
import { serve, launch, recorder, sleep, OUT, repoDir } from './lib.mjs';
const srv = await serve(repoDir('WaermewendeTycoon'), 8104);
const { browser, page } = await launch();
await page.addInitScript(() => { Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); });
await page.goto('http://127.0.0.1:8104/waermewende-tycoon-v4.html'); await sleep(1200);
await page.click('text=Azubi'); await sleep(6500);
// pick visible buildings near the centre of the map
const pick = await page.evaluate(() => {
  const mw = document.querySelector('#mapwrap').getBoundingClientRect();
  const cx = mw.left + mw.width / 2, cy = mw.top + mw.height / 2;
  return [...document.querySelectorAll('.bld')].map(b => { const r = b.getBoundingClientRect(); return { id: b.dataset.id, x: r.left + r.width / 2, y: r.top + r.height / 2, d: Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy) }; })
    .filter(p => p.x > mw.left + 60 && p.x < mw.right - 80 && p.y > mw.top + 40 && p.y < mw.bottom - 40).sort((a, b) => a.d - b.d).slice(0, 3);
});
console.log(pick);
const rec = await recorder(page); await rec.start(); await sleep(900);
for (const [i, p] of pick.slice(0, 2).entries()) {
  await page.mouse.click(p.x, p.y); await sleep(1300);
  const btn = page.locator('button.bigbtn').filter({ hasText: i === 0 ? 'Wärmepumpen' : 'Kesseltausch' }).first();
  if (await btn.count()) { await btn.click(); } await sleep(1700);
  await page.screenshot({ path: `${OUT}/waerme-step${i}.png` });
  await page.keyboard.press('Escape'); await sleep(300);
}
await page.click('#btnFast'); await sleep(1800);
console.log('end', rec.mark());
await rec.stop('waerme', { from: 0.2, len: 8 });
await browser.close(); srv.close();
