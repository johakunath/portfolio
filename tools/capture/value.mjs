// Wertsteigerung estimator. Build first: npm ci && npx vite build --base ./ in Appreciation-estimator.
// Clip: object type, holding period and price change; the three scenarios update. Run: node value.mjs
import { serve, launch, recorder, sleep, OUT, repoDir } from './lib.mjs';
const srv = await serve(repoDir('Appreciation-estimator', 'dist'), 8109);
const { browser, page } = await launch();
await page.goto('http://127.0.0.1:8109/'); await sleep(2000);
const rec = await recorder(page); await rec.start(); await sleep(800);
await page.click('button:has-text("Altbau saniert")'); await sleep(1300);
const hold = page.locator('input').nth(1);
await hold.click({ clickCount: 3 }); await sleep(200); await page.keyboard.type('25', { delay: 120 }); await page.keyboard.press('Tab'); await sleep(1300);
await page.click('button:has-text("ETW Neubau")'); await sleep(1300);
const price = page.locator('input').nth(0);
await price.click({ clickCount: 3 }); await sleep(200); await page.keyboard.type('420000', { delay: 90 }); await page.keyboard.press('Tab'); await sleep(1500);
console.log('end', rec.mark());
await rec.stop('value', { from: 0.3, len: 8 });
await browser.close(); srv.close();
