// Silicon Dawn clip: the game's own automatic player builds the whole campaign in seven seconds, from the
// first drill in the morning to the Dawn Engine at night. Needs a GPU and the repo with node_modules.
// The panels are HTML and not part of the picture. Takes about a minute. Run: node chip.mjs
import { spawn } from 'node:child_process';
import path from 'node:path';
import { launch, sleep, frame, cut, repoDir } from './lib.mjs';
const dir = repoDir('Silicon Dawn'), port = 5193;
const srv = spawn(process.execPath, [path.join(dir, 'node_modules/vite/bin/vite.js'), '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
const { browser, page } = await launch({ gpu: true, width: 1920, height: 1200 });
try {
  for (let i = 0; i < 40; i++) { try { await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'commit' }); break; } catch { await sleep(500); } }
  await page.waitForFunction(() => window.__sd, null, { timeout: 120000 });
  await page.exposeFunction('saveFrame', (n, data) => frame('chip', 'chip', n, data));
  console.log(await page.evaluate(async () => {
    const BUILD = 165, FINALE = 45, MOST = 180; // pictures while building, pictures of the finale, buildings at the end
    const { AutoPlayer } = await import('/src/sim/autoplayer.ts'), { step } = await import('/src/sim/sim.ts');
    const g = window.__sd, rig = g.rig;
    g.quality.setChoice('quality'); g.hud.closeModals(); document.querySelector('#title')?.classList.remove('show'); g.hud.openModal = null;
    g.newGame(20261119, 'standard'); g.paused = true; g.cinematic = null; g.focusTarget = null;
    window.requestAnimationFrame = () => 0; // the game's own loop stops, every picture is drawn by hand
    let tod = 0.3; // time of day, 0.5 = noon
    const setTod = rig.setTimeOfDay.bind(rig); rig.setTimeOfDay = (_, era, aurora, bias) => setTod(tod, era, aurora, bias);
    g.view.frontierAnim = 1;
    const s = g.s, player = new AutoPlayer(s); let tick = 0;
    const play = () => { if (tick % 20 === 0) player.think(); step(s); tick++; };
    const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    for (let f = 0; f < BUILD + FINALE; f++) {
      if (f < BUILD) { // play on until the base has as many buildings as this picture needs
        const want = 4 + (MOST - 4) * Math.pow(f / BUILD, 1.1);
        for (let i = 0; i < 1500 && !s.flags.campaignDone && (i < 4 || s.buildings.length < want); i++) play();
      } else while (!s.flags.campaignDone && tick < 200000) play();
      s.signals.length = s.feed.length = s.events.length = 0; // no news, no heatwave tint
      const k = f / (BUILD + FINALE), e = ease(k * 1.2);
      rig.target.set(64.5 - 6.5 * e, 1, 65 - 0.5 * e);
      rig.view = g.viewTarget = 6.2 + 10.3 * ease(k * 1.15); rig.yaw = g.yawTarget = Math.PI / 4 + 0.55 * k;
      tod = 0.3 + 0.2 * ease(k / 0.5) + 0.4 * ease((k - 0.42) / 0.36);
      g.finale = f >= BUILD ? 0.01 + 0.13 * (f - BUILD) / FINALE : 0; g.vel.set(0, 0); g.view.shake = g.flash = 0;
      g.tickFrame(1 / 30);
      await window.saveFrame(f, rig.renderer.domElement.toDataURL('image/jpeg', 0.95).split(',')[1]);
    }
    return { era: s.era, buildings: s.buildings.length, done: s.flags.campaignDone };
  }));
} finally { await browser.close(); srv.kill(); }
cut('chip', 'chip', [['chip', 0, 209]], 30);
