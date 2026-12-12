// Ich will malen clip: colouring the T. rex in Bunte Bilder. Tap points fit the default picture
// at 960x600; check the last frame if the picture or layout changes. Run: node malen.mjs
import { serve, launch, recorder, still, sleep, OUT, repoDir } from './lib.mjs';
const srv = await serve(repoDir('Ichwillmalen'), 8105);
const { browser, page } = await launch();
await page.goto('http://127.0.0.1:8105/coloring.html'); await sleep(2500);
const sw = { green: [452, 540], lightblue: [542, 540], orange: [358, 540], yellow: [406, 540], teal: [496, 540], brown: [726, 540] };
const steps = [['green', 440, 320, 1], ['green', 600, 185, 0], ['green', 538, 288, 0], ['green', 425, 405, 0], ['green', 505, 400, 0], ['green', 465, 372, 0], ['lightblue', 300, 160, 1], ['orange', 640, 402, 1], ['yellow', 318, 414, 1]];
const rec = await recorder(page); await rec.start(); await sleep(700);
for (const [c, x, y, pick] of steps) {
  if (pick) { await page.mouse.click(...sw[c]); await sleep(420); }
  await page.mouse.click(x, y); await sleep(pick ? 780 : 480);
}
await sleep(800);
console.log('end', rec.mark());
await rec.stop('malen', { from: 0.2, len: 8 });
await page.screenshot({ path: OUT + '/malen-end.png' });
await browser.close(); srv.close();
