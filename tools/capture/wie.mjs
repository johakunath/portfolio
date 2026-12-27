// Wie funktioniert das? clip and still: the digger is cut open, works, turns to glass and comes apart.
// Filmed picture by picture on a stopped clock (Playwright's page.clock), so it needs no GPU.
// First, in the project repo: npm ci && npx vite build --base ./   Run: node wie.mjs (three browsers share the pictures)
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serve, launch, frame, cut, cover, sleep, OUT, repoDir } from './lib.mjs';
const N = 233, PARTS = 3;
if (!process.argv[2]) {
  fs.rmSync(path.join(OUT, 'frames-wie'), { recursive: true, force: true });
  const codes = await Promise.all(Array.from({ length: PARTS }, (_, i) => new Promise(done =>
    spawn(process.execPath, [fileURLToPath(import.meta.url), String(i + 1)], { stdio: 'inherit' }).on('exit', done))));
  if (codes.some(c => c !== 0)) throw new Error('A part failed: ' + codes);
  cut('wie', 'frames-wie', [['a', 0, N - 1]], 26);
  cover('wie', 'frames-wie', 'a', 44);
  process.exit(0);
}
// One part: plays everything from the start, but draws and saves only its own pictures.
const part = Number(process.argv[2]) - 1, first = Math.floor(N * part / PARTS), last = Math.floor(N * (part + 1) / PARTS) - 1;
const srv = await serve(repoDir('wie-funktioniert-das', 'dist'), 8116 + part);
const { browser, page } = await launch({ webgl: true, width: 1280, height: 800 });
await page.clock.install();
await page.goto('http://127.0.0.1:' + (8116 + part) + '/#bagger');
await page.waitForSelector('[data-ready=true]', { timeout: 90000 });
await sleep(1000);
await page.clock.pauseAt(new Date(Date.now() + 5000));
await page.evaluate(() => {
  const s = window.machine.stage, r = s.renderer, draw = r.render.bind(r);
  // Undrawn steps still place everything, or the camera drifts and the parts do not join up.
  r.render = () => { s.scene.updateMatrixWorld(); s.camera.updateMatrixWorld(); };
  window.drawNow = () => draw(s.scene, s.camera);
});

// Seconds and where the slider stands: 0 closed, 0.29 cut, 0.55 glass, 1 apart.
const KEYS = [[0, 0], [0.5, 0], [1.5, 0.29], [3.9, 0.29], [4.7, 0.55], [5.3, 0.55], [6.8, 1], [8, 1]];
const at = t => {
  const i = Math.max(1, KEYS.findIndex(([s]) => s >= t));
  const [[t0, a], [t1, b]] = [KEYS[i - 1], KEYS[i]], k = Math.min(1, (t - t0) / (t1 - t0));
  return a + (b - a) * k * k * (3 - 2 * k);
};
for (let n = 0; n <= last; n++) {
  const t = n / 30;
  await page.evaluate(({ t, v, n }) => {
    const m = window.machine;
    m.open(v);
    if (n === 45) m.setRunning(true);
    if (n === 51) { m.model.input('boom', 1); m.model.input('arm', 1); m.model.input('bucket', -1); }
    if (n === 84) { m.model.input('boom', -1); m.model.input('arm', -1); m.model.input('bucket', 1); }
    if (n === 117) { for (const c of ['boom', 'arm', 'bucket']) m.model.input(c, 0); m.setRunning(false); }
  }, { t, v: at(t), n });
  await page.clock.runFor(n % 3 ? 33 : 34);
  // The app's layout observer needs a real paint: a tiny screenshot forces one in the steps that are not saved.
  if (n < first) { await page.screenshot({ clip: { x: 0, y: 0, width: 8, height: 8 } }); continue; }
  await page.evaluate(() => window.drawNow());
  frame('frames-wie', 'a', n, (await page.screenshot({ type: 'jpeg', quality: 93 })).toString('base64'));
}
await browser.close(); srv.close();
