// Betongold Tycoon clip. Submits the start dialog before recording, so the preset household
// figures never show. +1 month -> marketplace -> listing -> inspection. Run: node beton.mjs
import { serve, launch, recorder, sleep, OUT, repoDir } from './lib.mjs';
const srv = await serve(repoDir('betongold-tycoon'), 8103);
const { browser, page } = await launch();
await page.goto('http://127.0.0.1:8103/');
await page.waitForFunction(() => document.querySelector('#dlg-neu')?.open);
await page.evaluate(() => { const f = document.querySelector('#form-neu'); f.elements.seed.value = 'portfolio'; f.requestSubmit(); });
await page.waitForFunction(() => !document.querySelector('#dlg-neu').open);
await page.waitForFunction(() => [...document.images].every(i => i.complete)); await sleep(6000); // toast gone
const rec = await recorder(page); await rec.start(); await sleep(900);
await page.click('#btn-step-monat'); await sleep(1300);
await page.evaluate(() => { const d = document.querySelector('#dlg-event'); if (d?.open) { document.querySelector('#event-optionen button')?.click(); document.querySelector('#btn-event-weiter')?.click(); } });
await page.click('#nav-marktplatz'); await sleep(1400);
await page.click('.markt-karte'); await sleep(1500);
await page.click('#btn-besichtigen'); await sleep(1300);
await page.evaluate(() => document.querySelector('#screen-expose').scrollBy({ top: 260, behavior: 'smooth' })); await sleep(1300);
console.log('end', rec.mark());
await rec.stop('beton', { from: 0.3, len: 8 });
await browser.close(); srv.close();
