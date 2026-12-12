// Contracting concept site clip: the design switcher at the top. Footer and contact block hold an
// e-mail and a street address, so the clip stays at the top of the page. Run: node contract.mjs
import { serve, launch, recorder, sleep, OUT, repoDir } from './lib.mjs';
const srv = await serve(repoDir('Contracting-Demo-Website'), 8110);
const { browser, page } = await launch();
await page.goto('http://127.0.0.1:8110/'); await page.waitForLoadState('networkidle'); await sleep(2500);
const rec = await recorder(page); await rec.start(); await sleep(1400);
await page.click('.switcher__btn:has-text("Wärmewende")'); await sleep(2600);
await page.click('.switcher__btn:has-text("Portfolio OS")'); await sleep(2800);
console.log('end', rec.mark());
await rec.stop('contract', { from: 0.3, len: 8 });
await browser.close(); srv.close();
