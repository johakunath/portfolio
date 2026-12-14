// Waermewende Tycoon (version 2, 3D) still and clip. The project has no public repo: it is expected
// next to this folder as WaermewendeTycoon2. Needs a GPU. A scripted player runs the company up to
// late autumn (seeded, so the run repeats), then the camera circles the town while the first snow falls.
// Run: node waerme.mjs [test] [day] [seed]   ("test" takes the still only)
import { spawn } from 'node:child_process';
import path from 'node:path';
import { launch, recorder, still, sleep, fps, OUT, repoDir } from './lib.mjs';
const dir = repoDir('WaermewendeTycoon2'), port = 8121, test = process.argv[2] === 'test';
// The dev server, because only there the game gives access to its camera and its state.
const srv = spawn(process.execPath, [path.join(dir, 'node_modules/vite/bin/vite.js'), '--port', port, '--host', '127.0.0.1'], { cwd: dir, stdio: 'ignore' });
const { browser, page } = await launch({ gpu: true, width: 1280, height: 800 });
try {
  for (let i = 0; i < 40; i++) { try { await page.goto(`http://127.0.0.1:${port}/`); break; } catch { await sleep(500); } }
  await page.waitForFunction(() => window.__stage && window.__game); await sleep(6000);

  const info = await page.evaluate(async ([until, seed]) => {
    const G = await import('/src/sim/game.ts'), E = await import('/src/sim/econ.ts');
    const { BAL } = await import('/src/data/balance.ts');
    const g = window.__game; g.start(0, true); g.s = G.newGame(seed);
    const s = g.s;
    // what signed projects and open offers will still cost
    const committed = () => G.DEFS.reduce((c, d, i) => {
      const b = s.buildings[i];
      if (b.status === 'angebot' && b.offer) c += E.capex(d, b.offer.tech);
      if (b.project && b.contract && ['planung', 'foerderung'].includes(b.project.stage)) c += E.capex(d, b.contract.tech);
      return c;
    }, 0);
    for (let n = 0; n < 3000 && !s.over && s.day < until; n++) {
      if (s.decision) { G.cmdDecide(s, 0); continue; }
      G.DEFS.forEach((def, i) => {
        const b = s.buildings[i];
        if (b.status === 'frei' && s.cash > 5000) G.cmdTermin(s, i);
        else if (b.status === 'bereit' && s.day >= b.cooldownUntil) {
          const o = E.standardOffer(def, def.rented ? 'hybrid' : 'wp', s.market);
          for (let k = 0; k < 12 && def.rented && !E.evalOffer(def, b, o, s.market, { rep: s.rep, day: s.day }).kn.ok; k++) {
            o.grundpreis = Math.max(20, Math.round(o.grundpreis * 0.92)); o.arbeitspreis = Math.round(o.arbeitspreis * 9.7) / 10;
          }
          const e = E.evalOffer(def, b, o, s.market, { rep: s.rep, day: s.day });
          const months = Math.max(0, (BAL.yearDays - s.day) / 30);
          const burn = months * (s.crews.length * BAL.crewSalary + BAL.fixedCosts) - months / 12 * G.yearlyMargin(s) * 0.6;
          if (e.capex - e.zuschuss <= s.cash + BAL.maxLoan - s.loan - committed() - Math.max(40000, burn) && e.chance > 0.05 && e.margin > 0) G.cmdAngebot(s, i, o);
        }
        if (b.fault && b.fault.crew === null) { const c = G.activeCrews(s).find(c => c.job?.kind !== 'repair'); if (c) G.cmdDispatch(s, i, c.id); }
      });
      const waiting = s.buildings.filter(b => b.project?.stage === 'montage' && b.project.crew === null).length;
      if (waiting >= 2 && s.crews.length < 2 && s.cash > 40000) G.cmdHire(s);
      if (s.cash < committed() + 15000 && s.loan < BAL.maxLoan) G.cmdLoan(s, 1);
      G.step(s);
    }
    return { day: s.day, date: G.dateOf(s.day).label, temp: s.market.temp, over: s.over, cash: s.cash, dec: G.decarb(s), st: s.buildings.map(b => b.status).join(' '), bounds: window.__stage.world.bounds };
  }, [+(process.argv[3] || 262), +(process.argv[4] || 7)]);
  console.log(info);
  // The news list, hints and pop-ups name joke companies and cover the town: leave them out.
  await page.addStyleTag({ content: '.feed,.tip,.toasts,.perf,.legend{display:none!important}' });
  await page.mouse.move(640, 60);
  const view = (...v) => page.evaluate(v => window.__stage.view(...v), v);
  await view(20, 2, 2, 185, 35, 24); await sleep(2500);
  await still(page, 'waerme', 6);
  if (!test) {
    const rec = await recorder(page);
    await rec.start();
    // camera: a slow half circle that comes closer; the game runs at 3x and nothing may stop it
    await page.evaluate(async () => {
      const G = await import('/src/sim/game.ts'), g = window.__game, st = window.__stage;
      const t0 = performance.now(); g.speed = 3;
      const tick = (now) => {
        const u = Math.min(1, (now - t0) / 9000), e = u * u * (3 - 2 * u);
        st.view(20 - 14 * e, 2, 2 + 2 * e, 185 - 75 * e, 35 - 3 * e, 24 - 50 * e);
        g.wissenQueue = []; if (g.s.decision) G.cmdDecide(g.s, 0);
        if (u < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    await sleep(5600); await page.click('text=Heizungs-CO'); await page.mouse.move(640, 60); await sleep(3200);
    console.log('end', rec.mark(), await page.evaluate(() => [window.__game.s.day, window.__game.s.market.temp]));
    await rec.stop('waerme', { from: 0.3, len: 8, crf: 33 });
  }
  console.log('fps', (await fps(page)).toFixed(0));
} finally { await browser.close(); srv.kill(); }
