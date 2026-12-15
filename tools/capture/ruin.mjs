// Ruinenstadt Berlin still and clip: four staged boss fights seen from above, filmed picture by picture.
// Needs a GPU and the repo with node_modules. Takes about five minutes. Nothing in the game folder is changed:
// the four small patches below happen in the browser only, and requests to other servers are blocked.
// Run: node ruin.mjs [robo uhr rex tor]   (no names: everything; the still is a picture of robo)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { launch, sleep, frame, cut, cover, repoDir } from './lib.mjs';

// q: start options of the game. free: [x, z, radius] around the fight where barrels and the like are left out.
// run: the shot, runs in the page (see ruin-page.js). Cameras look down at 46 to 50 degrees, like the game (44).
const SHOTS = {
  // Alexanderplatz, golden light: the big clockwork robot and its soldiers. The still is picture 39.
  robo: { q: 'map=alex&sky=a&spawn=uhrwerkgross,uhrwerk,wurzler', free: [72, -50, 13], run: () => { ST.light(0.95, 1.2, 1.08, 0.45, { saturation: 1.5, contrast: 1.14 });
    return ST.shot('robo', { n: 66, wait: 46, hold: 120, gear: 'zitklinge', hero: [71.2, -48.2], boss: true, foes: [['uhrwerkgross', 72.6, -52.4], ...ST.ring('uhrwerk', 72, -51, 5.6, 185, 355, 5), ...ST.ring('wurzler', 72, -51, 4.6, 20, 165, 5)],
      act: i => ({ power: i >= 20 && i < 24, attack: (i >= 90 && i < 94) || (i >= 104 && i < 108) }),
      cam: t => ST.above(71.6, -50, 12 + (1.3 - t) * 0.8, 50, 1, -14 + (1.3 - t) * 5) }); } },
  // Alexanderplatz: the World Clock itself is the boss, its planets fly out.
  uhr: { q: 'map=alex&sky=a&spawn=weltzeituhr,uhrwerk,wurzler', free: [72, -53, 14], run: () => { ST.light(0.95, 1.2, 1, 0.4, { saturation: 1.45, contrast: 1.14 });
    return ST.shot('uhr', { n: 60, wait: 46, hold: 120, gear: 'zitklinge', hero: [71.6, -50], boss: true, foes: [['weltzeituhr', 72.2, -56.6, 1, [0, 9, 9]], ...ST.ring('uhrwerk', 72, -50.5, 4.6, -20, 30, 2), ...ST.ring('uhrwerk', 72, -50.5, 4.6, 150, 200, 2), ...ST.ring('uhrwerk', 72, -50.5, 7.4, -30, 0, 2), ...ST.ring('uhrwerk', 72, -50.5, 7.4, 180, 210, 2), ...ST.ring('wurzler', 72, -50.5, 2.7, 0, 180, 6)],
      act: i => ({ power: i >= 20 && i < 24, attack: i >= 80 && i < 84 }),
      cam: t => ST.above(72, -52.6, 17 - t, 46, 2, -8 - t * 6) }); } },
  // Spreepark: T. rex and raptors. Fire blade.
  rex: { q: 'map=koepenick&spawn=rex,raptor', free: [-104, -31, 10], run: () => { ST.light(2.4, 2.8, 1.4, 0.35, { saturation: 1.3 });
    return ST.shot('rex', { n: 60, wait: 46, hold: 60, gear: 'turm', hero: [-102.6, -29], boss: true, foes: [['rex', -105.6, -33, 1, [9, 0.6, 9]], ...ST.ring('raptor', -104, -31, 5, -60, 110, 5, 0.6), ...ST.ring('raptor', -104, -31, 6, 150, 200, 2, 0.6)],
      act: i => ({ power: i >= 20 && i < 24, attack: i >= 84 && i < 88 }),
      cam: t => ST.above(-104, -31.2, 14.6 - t * 0.8, 46, 1.4, -22 - t * 8) }); } },
  // Brandenburg Gate square in the neon rain: bouncer, guard drones, cable ghouls.
  tor: { q: 'map=mitte&spawn=tuersteher,wachdrohne,kabel', free: [31, -62, 11], run: () => { ST.light(1.3, 1.5, 1, 0.35, { saturation: 1.45 });
    return ST.shot('tor', { n: 56, wait: 46, hold: 70, gear: 'zitklinge', hero: [31.4, -62], boss: true, foes: [['tuersteher', 27.6, -62.6], ...ST.ring('kabel', 31, -62, 4.2, -120, 120, 7, 0.6), ...ST.ring('wachdrohne', 31, -62, 6, 150, 210, 2)],
      act: i => ({ power: i >= 20 && i < 24, attack: i >= 80 && i < 84 }),
      cam: t => ST.above(30, -62, 14.6 - t * 0.6, 46, 1.3, 70 + t * 7) }); } },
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
    await patch('render/enemies-alex.ts', /hammerSickle\(k, ?384[^;]*;/, ''); // the robots' plates stay plain red
    await patch('render/enemies.ts', /multiplyScalar\(k \* 0?\.85\)/, 'multiplyScalar(k * 0.15)'); // softer white hit flash, or the bosses flicker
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
if (names.includes('robo')) cover('ruin', 'ruin', 'robo', 39, 4);
if (Object.keys(SHOTS).every(n => names.includes(n))) cut('ruin', 'ruin', [['robo', 8, 62], ['uhr', 12, 54], ['rex', 12, 58], ['tor', 12, 50]], 32);
