// Link preview picture (og:image): the hero at 1200x630, without the nav and the buttons.
// Serve the folder first (python3 -m http.server 8000), then: node tools/capture/og.mjs
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import path from 'node:path';
let pw;
try { pw = (await import('playwright')).default; }
catch { pw = createRequire(path.join(execSync('npm root -g').toString().trim(), 'x'))('playwright'); }
const b = await pw.chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await p.goto('http://127.0.0.1:8000/');
await p.waitForTimeout(4000); // let the 3D figure load
await p.addStyleTag({ content: 'header.nav,.hero .btns{display:none!important}' });
await p.waitForTimeout(1500);
await p.screenshot({ path: 'assets/og.jpg', type: 'jpeg', quality: 85 });
await b.close();
