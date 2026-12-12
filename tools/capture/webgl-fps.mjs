// Measures frame rate of a WebGL build under software rendering (SwiftShader). Below about 15 fps
// a clip is not worth shipping; capture it on the desktop PC instead.
// node webgl-fps.mjs Ruinenstadt-Berlin dist '?autostart&profile=Leistung' ruin 20000
import { serve, launch, sleep, fps, OUT, repoDir } from './lib.mjs';
const [repo, sub, url, name, wait] = process.argv.slice(2);
const srv = await serve(repoDir(repo, sub), 8102);
const { browser, page } = await launch({ webgl: true });
page.on('console', m => { if (m.type() === 'error') console.log('console.error', m.text().slice(0, 150)); });
await page.goto('http://127.0.0.1:8102/' + url);
await sleep(+wait || 15000);
console.log(name, 'fps', (await fps(page, 3000)).toFixed(1));
await page.screenshot({ path: `${OUT}/${name}-test.png` });
await browser.close(); srv.close();
