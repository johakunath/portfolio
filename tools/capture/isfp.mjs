// Sanierungsfahrplan Kompakt (repo iSFP-Schnellcheck) clip: preset -> 03 Fahrplan -> 04 Ergebnis. The form on step 01 holds a
// placeholder street address; clip and still never show it. Run: node isfp.mjs
import { serve, launch, recorder, still, sleep, repoDir } from './lib.mjs';
const srv = await serve(repoDir('iSFP-Schnellcheck'), 8108);
const { browser, page } = await launch();
await page.goto('http://127.0.0.1:8108/'); await sleep(2000);
const rec = await recorder(page); await rec.start(); await sleep(800);
await page.click('text=EFH 70er-Jahre'); await sleep(1300);
await page.click('text=03Fahrplan'); await sleep(1700);
await page.mouse.wheel(0, 300); await sleep(1100);
await page.click('text=04Ergebnis'); await sleep(1500);
await page.mouse.wheel(0, 250); await sleep(1300);
console.log('end', rec.mark());
await rec.stop('isfp', { from: 0.3, len: 8 });
// Still: step 03, the renovation packages on the way from the old to the new energy class.
await page.click('text=03Fahrplan'); await sleep(1800);
await still(page, 'isfp');
await browser.close(); srv.close();
