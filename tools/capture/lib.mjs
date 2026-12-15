// Shared helpers for the capture scripts in this folder. See docs/CAPTURES.md.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const PORTFOLIO = path.resolve(HERE, '../..');
// Raw captures, frames and test shots. Git-ignored; copy finished files into assets/ by hand.
export const OUT = path.join(HERE, 'out');
fs.mkdirSync(OUT, { recursive: true });

// Project repos are expected next to the portfolio checkout (PROJECTS_DIR overrides that).
// Also accepts <root>/johakunath/<name in lower case>, where read-only clones land in cloud sessions.
const ROOT = process.env.PROJECTS_DIR || path.resolve(PORTFOLIO, '..');
export function repoDir(name, sub = '') {
  for (const d of [path.join(ROOT, name), path.join(ROOT, name.toLowerCase()), path.join(ROOT, 'johakunath', name.toLowerCase())]) {
    if (fs.existsSync(d)) return path.join(d, sub);
  }
  throw new Error(`Repo ${name} not found under ${ROOT}. Clone it there or set PROJECTS_DIR.`);
}

// Playwright from a local install, else from the global node_modules.
let pw;
try { pw = (await import('playwright')).default; }
catch { pw = createRequire(path.join(execSync('npm root -g').toString().trim(), 'x'))('playwright'); }
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.glb':'model/gltf-binary', '.woff2':'font/woff2', '.woff':'font/woff', '.mp3':'audio/mpeg', '.ogg':'audio/ogg', '.wav':'audio/wav', '.webmanifest':'application/manifest+json', '.ico':'image/x-icon', '.ktx2':'image/ktx2', '.wasm':'application/wasm', '.txt':'text/plain', '.bin':'application/octet-stream', '.hdr':'application/octet-stream' };
export function serve(root, port, prefix = '') {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (prefix && p.startsWith(prefix)) p = p.slice(prefix.length - 1);
    let f = path.join(root, p);
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(port, '127.0.0.1', () => r(srv)));
}
// webgl: software rendering (cloud, slow). gpu: real graphics card on a Windows PC, for 3D games.
export async function launch({ webgl = false, gpu = false, width = 960, height = 600, scale = 1 } = {}) {
  const args = gpu ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : webgl ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] : [];
  const browser = await pw.chromium.launch(gpu ? { args, channel: 'chromium' } : { args });
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
  const page = await context.newPage();
  page.on('pageerror', e => console.log('PAGEERROR', String(e).slice(0, 200)));
  return { browser, context, page };
}
// Screencast recorder: start() then stop(name) writes frames + concat list.
export async function recorder(page) {
  const cdp = await page.context().newCDPSession(page);
  const frames = []; let t0 = null;
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    frames.push({ data, t: metadata.timestamp });
    try { await cdp.send('Page.screencastFrameAck', { sessionId }); } catch {}
  });
  return {
    async start() { t0 = Date.now() / 1000; await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 960, maxHeight: 600 }); },
    mark() { return Date.now() / 1000 - t0; },
    async stop(name, { from = 0, len = 7, crf = 26 } = {}) {
      const tEnd = Date.now() / 1000;
      await cdp.send('Page.stopScreencast');
      const dir = path.join(OUT, 'frames-' + name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
      // first frame timestamp is the reference
      const base = frames[0].t; const lines = [];
      frames.forEach((fr, i) => {
        const fn = path.join(dir, String(i).padStart(5, '0') + '.jpg');
        fs.writeFileSync(fn, Buffer.from(fr.data, 'base64'));
        const next = i + 1 < frames.length ? frames[i + 1].t : base + (tEnd - t0);
        lines.push(`file '${fn}'`, `duration ${Math.max(0.001, next - fr.t).toFixed(4)}`);
      });
      lines.push(`file '${path.join(dir, String(frames.length - 1).padStart(5, '0') + '.jpg')}'`);
      fs.writeFileSync(path.join(dir, 'list.txt'), lines.join('\n'));
      const mp4 = path.join(OUT, name + '.mp4');
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-ss', String(from), '-t', String(len),
        '-vf', 'fps=30,scale=960:600:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p', '-color_range', 'tv', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-profile:v', 'high', '-movflags', '+faststart', '-an', mp4]);
      console.log('frames', frames.length, 'span', (frames.at(-1).t - base).toFixed(1), 's', mp4, fs.statSync(mp4).size);
      return mp4;
    }
  };
}
// q: ffmpeg JPEG quality, 2 (best) to 31.
export async function still(page, name, q = 3) {
  const png = path.join(OUT, name + '.png');
  await page.screenshot({ path: png });
  const jpg = path.join(OUT, name + '.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', 'scale=960:600:flags=lanczos', '-q:v', String(q), jpg]);
  console.log('still', jpg, fs.statSync(jpg).size);
  return jpg;
}
// For games that are filmed picture by picture: save one picture (base64 JPEG) as out/<dir>/<shot>-NNN.jpg ...
export function frame(dir, shot, n, data) {
  fs.mkdirSync(path.join(OUT, dir), { recursive: true });
  fs.writeFileSync(path.join(OUT, dir, `${shot}-${String(n).padStart(3, '0')}.jpg`), Buffer.from(data, 'base64'));
}
// ... and cut the pictures into a clip. shots: [['name', first, last], ...], 30 pictures a second.
export function cut(name, dir, shots, crf = 30) {
  const list = path.join(OUT, dir, 'list.txt'), mp4 = path.join(OUT, name + '.mp4');
  fs.writeFileSync(list, shots.flatMap(([s, a, b]) => Array.from({ length: b - a + 1 }, (_, i) => `file '${s}-${String(a + i).padStart(3, '0')}.jpg'\nduration 0.0333333`)).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-r', '30', '-f', 'concat', '-safe', '0', '-i', list,
    '-vf', 'fps=30,scale=960:600:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'veryslow', '-crf', String(crf), '-profile:v', 'high', '-movflags', '+faststart', '-an', mp4]);
  console.log('clip', mp4, fs.statSync(mp4).size);
}
// One picture of a shot as the cover still.
export function cover(name, dir, shot, n, q = 3) {
  const jpg = path.join(OUT, name + '.jpg');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(OUT, dir, `${shot}-${String(n).padStart(3, '0')}.jpg`), '-vf', 'scale=960:600:flags=lanczos', '-q:v', String(q), jpg]);
  console.log('still', jpg, fs.statSync(jpg).size);
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
// Measure requestAnimationFrame rate over ms
export async function fps(page, ms = 2000) {
  return page.evaluate(ms => new Promise(r => { let n = 0; const s = performance.now(); const f = () => { n++; if (performance.now() - s < ms) requestAnimationFrame(f); else r(n * 1000 / (performance.now() - s)); }; requestAnimationFrame(f); }), ms);
}
