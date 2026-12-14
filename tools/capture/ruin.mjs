// Ruinenstadt Berlin still and clip: four staged fights in front of four landmarks, filmed picture by picture.
// Needs a GPU and the repo with node_modules. Takes about five minutes. Nothing in the game folder is changed:
// the two small patches below happen in the browser only, and requests to other servers are blocked.
// Run: node ruin.mjs [uhr tor kirche rad still]   (no names: everything)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { launch, sleep, frame, cut, cover, repoDir } from './lib.mjs';

// q: start options of the game. free: [x, z, radius] around the camera where barrels and the like are left out.
// run: the shot, runs in the page (see ruin-page.js).
const SHOTS = {
  // Alexanderplatz: the World Clock has legs. Hammer leap.
  uhr: { q: 'map=alex&sky=b&spawn=weltzeituhr,uhrwerk,wurzler', free: [92, -62, 8], run: () => { ST.light(1, 1.15, 1, 0.5);
    return ST.shot('uhr', { n: 66, gear: 'pbrecher', hero: [93.3, -66], boss: true, foes: [['weltzeituhr', 81.5, -55.5, 1, [0, 9, 9]], ['uhrwerk', 86.5, -62, .1], ['uhrwerk', 84, -65, .1], ['uhrwerk', 87, -58.3, .1]],
      act: i => ({ ultimate: i > 18 && i < 22, attack: i > 78 && i % 10 === 0 }),
      cam: t => { const k = ST.ease(t, 0.55, 1.15), a = t * 0.15; return { pos: ST.mix([94.2, 0.7, -63.4 + a], [92.6, 2.9, -62.6 + a], k), look: ST.mix([84.6, 4.9, -60.1], [84.2, 2.6, -60.4], k), fov: 58 }; } }); } },
  // Brandenburg Gate in the rain. Blade.
  tor: { q: 'map=mitte&spawn=tuersteher,wachdrohne,kabel', free: [34, -62, 10], run: () => { ST.light(3.2, 3.4, 1.5, 0.3, { saturation: 1.35 });
    return ST.shot('tor', { n: 52, gear: 'zitklinge', hero: [31.4, -62], foes: [['kabel', 29, -63.9, .05], ['kabel', 28.6, -60.4, .05], ['kabel', 32, -64.8, .05], ['kabel', 30.4, -58.9, .05], ['kabel', 26.6, -62.2, .05], ['wachdrohne', 23, -60]],
      act: (i, d) => ({ power: i > 14 && i < 18, attack: i > 44 && i % 9 === 0, moveX: i < 14 ? -0.4 : d.l > 2 && i > 92 ? d.x * .6 : 0, moveZ: i > 92 && d.l > 2 ? d.z * .6 : 0 }),
      cam: t => ({ pos: [35.3 - t * .35, 0.9, -60.5 - t * .7], look: [26.5, 3.9, -62], fov: 60 }) }); } },
  // Memorial Church at night. Spear.
  kirche: { q: 'map=charlottenburg&spawn=conferencier,loge,scherbe', free: [112, 165, 10], run: () => { ST.light(1.15, 1.3, 1.12, 0.6);
    return ST.shot('kirche', { n: 44, gear: 'siegsp', hero: [113.6, 168], foes: [['conferencier', 107.6, 158.6], ['scherbe', 112.6, 163.4, .05], ['scherbe', 110.4, 162, .05], ['loge', 114.4, 160.6, .1], ['scherbe', 109, 164.6, .05]],
      act: i => ({ attack: i > 6 && i < 58 && i % 8 === 0, power: i > 62 && i < 66 }),
      cam: t => ({ pos: [115.6 - t * .7, 1.2 + t * .2, 171.4], look: [110.8, 4.6, 160], fov: 58 }) }); } },
  // Spreepark: T. rex in front of the Ferris wheel. Hammer leap.
  rad: { q: 'map=koepenick&spawn=rex,raptor', free: [-103, -31, 9], run: () => { ST.light(3.4, 3.6, 1.7, 0.35, { saturation: 1.15 });
    return ST.shot('rad', { n: 62, gear: 'pbrecher', hero: [-100.6, -30.4], boss: true, foes: [['rex', -110.2, -32.4, 1, [9, .1, 9]], ['raptor', -106, -35.5, .05], ['raptor', -108.5, -28.4, .05]],
      act: i => ({ ultimate: i > 54 && i < 58 }),
      cam: t => ({ pos: [-102.8 + t * .2, 0.7 + t * .1, -28.1 + t * .3], look: [-110.6, 4.4, -33], fov: 62 }) }); } },
  // Cover: the World Clock walks next to the TV tower while the hero jumps.
  still: { q: 'map=alex&sky=b&spawn=weltzeituhr,uhrwerk,wurzler', free: [92, -62, 8], run: () => { ST.light(1, 1.1, 1, 0.5);
    return ST.shot('still', { n: 14, wait: 46, gear: 'pbrecher', hero: [93.3, -66], boss: true, foes: [['weltzeituhr', 81.5, -55.5, 1, [0, 9, 9]], ['uhrwerk', 86.5, -62], ['uhrwerk', 84, -65], ['uhrwerk', 87, -58.3]],
      act: i => ({ ultimate: i === 2 }),
      cam: () => ({ pos: [94.2, 0.7, -63.4], look: [84.6, 4.9, -60.1], fov: 58 }) }); } },
};

const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SHOTS);
const dir = repoDir('Ruinenstadt-Berlin'), port = 5192;
const srv = spawn(process.execPath, [path.join(dir, 'node_modules/vite/bin/vite.js'), '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
try {
  for (const name of names) {
    const { q, free: [x, z, radius], run } = SHOTS[name];
    const { browser, context, page } = await launch({ gpu: true, width: 1920, height: 1200 });
    await context.route(u => u.protocol.startsWith('http') && u.hostname !== '127.0.0.1', r => r.abort());
    const patch = (file, from, to) => page.route(`**/src/${file}*`, async r => {
      const res = await r.fetch(), a = await res.text(), b = a.replace(from, to);
      if (a === b) console.log('patch failed:', file);
      await r.fulfill({ response: res, body: b });
    });
    await patch('main.ts', 'renderer = r;', 'renderer = r; window.__r = r;');
    await patch('game/session.ts', 'generateProps(def, lots)', `generateProps(def, lots).filter(p => p.kind !== 'flagpole' && Math.hypot(p.x - ${x}, p.z - ${z}) >= ${radius})`);
    for (let i = 0; ; i++) { try { await page.goto(`http://127.0.0.1:${port}/?autostart&god&profile=Qualität&seed=7&gear=pbrecher&${q}`, { waitUntil: 'commit', timeout: 60000 }); break; } catch (e) { if (i > 20) throw e; await sleep(500); } }
    await page.waitForFunction(() => window.__game && window.__r, null, { timeout: 120000 });
    await sleep(1500);
    await page.evaluate(() => { // the game's camera, unless a pose is set
      const cam = window.__r.cam, update = cam.update.bind(cam); window.__pose = null;
      cam.update = (...a) => { update(...a); const p = window.__pose, c = cam.camera; if (!p) return; c.position.set(...p.pos); c.lookAt(...p.look); if (c.fov !== p.fov || c.far !== 450) { c.fov = p.fov; c.far = 450; c.updateProjectionMatrix(); } };
    });
    await page.exposeFunction('saveFrame', (shot, n, data) => frame('ruin', shot, n, data));
    await page.evaluate(fs.readFileSync(new URL('./ruin-page.js', import.meta.url), 'utf8'));
    await page.evaluate(() => ST.ready());
    await page.evaluate(`(${run})()`);
    console.log(name, 'done');
    await browser.close();
  }
} finally { srv.kill(); }
if (names.includes('still')) cover('ruin', 'ruin', 'still', 8, 2);
if (['uhr', 'tor', 'kirche', 'rad'].every(n => names.includes(n))) cut('ruin', 'ruin', [['uhr', 0, 65], ['tor', 0, 38], ['kirche', 0, 41], ['rad', 12, 61]], 30);
