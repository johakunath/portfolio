// Koepenick Kiezradar clip. Start the app first in its repo: pnpm install && pnpm build &&
// PORT=8111 pnpm start. Check the frames for personal names before using them. Run: node radar.mjs
import { launch, recorder, sleep, OUT } from './lib.mjs';
const { browser, page } = await launch();
await page.goto('http://127.0.0.1:8111/'); await page.waitForLoadState('networkidle').catch(() => {}); await sleep(2500);
const rec = await recorder(page); await rec.start(); await sleep(800);
await page.click('button:has-text("7 Tage")'); await sleep(1200);
await page.mouse.move(480, 400); await page.mouse.wheel(0, 380); await sleep(1500);
await page.click('button:has-text("Karte & Liste")'); await sleep(2200);
await page.mouse.wheel(0, 250); await sleep(1600);
console.log('end', rec.mark());
await rec.stop('radar', { from: 0.3, len: 8 });
await browser.close();
