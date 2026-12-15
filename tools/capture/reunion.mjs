// Reunion 2027: the "Orte" section. Picks a place, opens its sights, switches place. The top of the
// page (map, "Wer bist du?") and the vote show classmates' names: they stay out of frame. The vote
// endpoint is blocked, so no results or comments can load, and every step checks the visible text
// for a classmate's name. Run: node reunion.mjs
import { serve, launch, recorder, still, sleep, repoDir } from './lib.mjs';
const srv = await serve(repoDir('reunion-2027'), 8112);
const { browser, page } = await launch();
await page.route(/script\.google/, r => r.abort());
await page.goto('http://127.0.0.1:8112/'); await sleep(2500);
// Fails the run if a classmate's name is anywhere in the viewport.
async function guard(step) {
  const hit = await page.evaluate(() => {
    const names = window.R27DATA.PEOPLE.map(p => p[0]).filter(n => n !== 'Johannes');
    const re = new RegExp('\\b(' + names.join('|') + ')\\b');
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const m = n.textContent.match(re); if (!m || !n.parentElement.checkVisibility()) continue;
      const r = n.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight && r.width > 0) return m[0];
    }
    return null;
  });
  if (hit) { console.log('NAME IN FRAME at', step, hit); process.exit(1); }
}
const toOrte = () => page.evaluate(() => scrollTo(0, document.getElementById('orte').getBoundingClientRect().top + scrollY - 40));
await toOrte(); await sleep(2500);
// Load the photos of all places once, off camera.
for (const id of ['wei', 'nau', 'eis']) { await page.click(`[data-ort="${id}"]`); await sleep(1500); }
await toOrte(); await sleep(1200); await guard('start');
const rec = await recorder(page); await rec.start(); await sleep(900);
await page.click('[data-ort="wei"]'); await sleep(1400); await guard('weimar');
await page.mouse.move(480, 400); await page.mouse.wheel(0, 380); await sleep(900); await guard('scroll');
await page.locator('article.ort:not([hidden]) [data-tab="see"]').click(); await sleep(1500); await guard('see');
await page.mouse.wheel(0, 200); await sleep(1000); await guard('cards');
await page.click('[data-ort="nau"]'); await sleep(1500); await guard('naumburg');
console.log('end', rec.mark());
await rec.stop('reunion', { from: 0.4, len: 7.5 });
// Still: Weimar, tab "Sehen" with its photo cards.
await page.click('[data-ort="wei"]'); await sleep(1200);
await page.evaluate(() => { const t = document.querySelector('article.ort:not([hidden]) .tabs'); scrollTo(0, t.getBoundingClientRect().top + scrollY - 150); });
await sleep(1500); await guard('still');
await still(page, 'reunion');
await browser.close(); srv.close();
