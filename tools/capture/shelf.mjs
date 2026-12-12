// Checks the portfolio page: no failed requests, and the Recipe Compass clip plays on hover.
// Run: node shelf.mjs
import { serve, launch, sleep, OUT, PORTFOLIO } from './lib.mjs';
const srv = await serve(PORTFOLIO, 8112);
const { browser, page } = await launch();
const bad = []; page.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
await page.goto('http://127.0.0.1:8112/'); await sleep(1500);
const tile = page.locator('li.tile', { hasText: 'Recipe Compass' });
await tile.scrollIntoViewIfNeeded(); await tile.hover(); await sleep(2500);
console.log(await tile.evaluate(t => { const v = t.querySelector('video'); return { t: v.currentTime.toFixed(1), paused: v.paused, w: v.videoWidth }; }));
await tile.screenshot({ path: OUT + '/shelf-recipe.png' });
console.log('errors', bad);
await browser.close(); srv.close();
