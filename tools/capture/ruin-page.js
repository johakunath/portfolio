// Runs inside Ruinenstadt Berlin (loaded by ruin.mjs). The game stands still and every picture is made by hand:
// two steps of the game's own simulation, then one drawing with a camera we choose. Enemies, weapons, places and
// effects are the game's; what is staged is who stands where, the camera and a little more light.
(() => {
  const r = window.__r, G = window.__game, canvas = document.getElementById('game');
  G.hold(true);
  const render = r.render.bind(r); let allow = false;
  r.render = (...a) => { if (allow) render(...a); };
  r.frameTime = () => {}; // no automatic drop in quality
  const st = window.ST = { cam: null };
  const draw = dt => { allow = true; render(G.sim(), 1, dt); allow = false; };
  const one = input => { G.step(input, 1); if (st.cam) window.__pose = st.cam(); draw(1 / 60); };
  const pause = () => new Promise(r => setTimeout(r));
  const toward = (a, b) => { const x = b.x - a.x, z = b.z - a.z, l = Math.hypot(x, z) || 1; return { x: x / l, z: z / l, l }; };
  // drawing and reading have to happen in one go, or the picture is black
  const grab = () => new Promise(done => { draw(0); canvas.toBlob(b => { const f = new FileReader(); f.onload = () => done(f.result.split(',')[1]); f.readAsDataURL(b); }, 'image/jpeg', 0.94); });
  const clear = () => { const s = G.sim(); s.enemies.length = 0; s.run.toSpawn = 0; s.run.bossesToSpawn = []; };
  const hideBars = () => { for (const o of [r, ...Object.values(r), ...Object.values(r.fx)]) if (o && Array.isArray(o.bars)) for (const b of o.bars) b.back.material.opacity = b.fill.material.opacity = 0; };
  st.ready = async () => { st.E = await import('/src/sim/enemies.ts'); st.D = await import('/src/sim/debug-gear.ts'); st.L = await import('/src/sim/loadout.ts'); hideBars(); };
  st.mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  st.ease = (t, a, b) => { const c = Math.min(1, Math.max(0, (t - a) / (b - a))); return c * c * (3 - 2 * c); };
  // camera that looks down at (x, z): distance, pitch and turn in degrees
  st.above = (x, z, d, pitch, y = 1, turn = 0, fov = 36) => { const p = pitch * Math.PI / 180, a = turn * Math.PI / 180; return { pos: [x + Math.sin(a) * Math.cos(p) * d, y + Math.sin(p) * d, z + Math.cos(a) * Math.cos(p) * d], look: [x, y, z], fov }; };
  // n enemies on an arc round (x, z), from a0 to a1 degrees, not quite even
  st.ring = (kind, x, z, radius, a0, a1, n, hp) => Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180, q = radius * (1 + ((i * 37) % 5 - 2) * 0.04); return [kind, x + Math.cos(a) * q, z + Math.sin(a) * q, hp]; });
  // sky light, sun or moon and exposure as factors, fog as a factor
  st.light = (hemi, sun, exp, fog, look = {}) => { const k = r.sky, L = r.opts.look; r.applySky({ ...k, fogDensity: k.fogDensity * fog, hemi: { ...k.hemi, intensity: k.hemi.intensity * hemi }, sun: { ...k.sun, intensity: k.sun.intensity * sun }, look: { ...k.look, exposure: (k.look.exposure ?? L.exposure) * exp, ...look } }); };
  // o: gear, hero [x, z], foes [[kind, x, z, health factor, cooldowns]], boss (aim at the first one), wait (steps before
  // the first picture, everybody stays in place), hold (steps the others stay in place after that), n (pictures),
  // act(step, aim) and cam(seconds)
  st.shot = async (name, o) => {
    const s = G.sim(), p = s.player;
    Object.assign(s.abilities, { powerCd: 0, ultimateCd: 0 }); p.cast = null; p.state = 'move';
    st.L.setLoadout(s, { ...st.D.debugGear([o.gear]) });
    st.cam = null; clear(); G.teleport(...o.hero);
    for (let i = 0; i < 40; i++) one({});
    clear();
    const foes = o.foes.map(([kind, x, z, hp = 1, cd = [9, 9, 9]]) => { const e = st.E.spawnEnemy(s, x, z, kind, hp, 0.01); if (e.wake) e.wake = 0; e.cd = [...cd]; return e; });
    if (o.boss) foes[0].cycle = 1;
    const put = (e, x, z) => Object.assign(e, { x, z, px: x, pz: z });
    const aim = () => { const near = foes.filter(e => e.state !== 'dead').sort((a, b) => toward(p, a).l - toward(p, b).l)[0]; return toward(p, o.boss ? foes[0] : near ?? foes[0]); };
    for (let i = 0; i < (o.wait ?? 0); i++) { const d = aim(); st.cam = () => o.cam(0); one({ aimX: d.x, aimZ: d.z }); foes.forEach((e, j) => { put(e, o.foes[j][1], o.foes[j][2]); e.cd = (o.foes[j][4] ?? [9, 9, 9]).map(c => c || 0.5); }); if (i % 12 === 11) await pause(); }
    put(p, ...o.hero); foes.forEach((e, j) => { e.cd = [...(o.foes[j][4] ?? [9, 9, 9])]; });
    for (let i = 0; i < o.n * 2; i++) {
      const d = aim(); st.cam = () => o.cam(i / 60);
      one({ aimX: d.x, aimZ: d.z, ...o.act(i, d) });
      if (i < (o.hold ?? 0)) foes.forEach((e, j) => { if (j && e.state !== 'dead') put(e, o.foes[j][1], o.foes[j][2]); });
      if (i % 2) await window.saveFrame(name, (i - 1) / 2, await grab());
      if (i % 12 === 11) await pause();
    }
  };
})();
