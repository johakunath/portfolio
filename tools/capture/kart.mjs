// Toy Kart Racer still and clip: five moments from real races, filmed with a free camera by kart-studio.gd.
// Needs a GPU, the repo toy-racer (folder "Toy Racer") imported once in Godot 4.7, and GODOT set to the console
// program of Godot. Takes about four minutes. Drivers are the paper animals: no toy brands and no player names.
// Run: GODOT=<path to godot console exe> node kart.mjs [jump train tun loop wald]   (no names: everything)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { OUT, cut, cover, repoDir } from './lib.mjs';

// s: where the first kart starts (metres along the track). gaps, lats: distance behind it and place across the road per kart.
// warm: pictures before the camera runs. n: pictures. boost: [picture, kart]. focus: how many karts the camera looks at.
// cam0 to cam1: [metres ahead, metres to the right, height, look height, field of view], from the first kart,
// or from s if fixed. at, follow: look at this point of the track [metres, right, height], follow = share of the karts.
const road = { gaps: [0, 1.6, 3.2, 4.6], lats: [0.5, -1.5, 2, -0.3], focus: 3 };
const SHOTS = {
  // living room: all four jump over the pillow tower, in slow motion
  jump: { track: 'wohnzimmer', fps: 60, fixed: true, s: 20, warm: 80, n: 66, gaps: [7, 8.7, 0, 1.7], lats: [0.2, -1.7, 1.8, -0.4], focus: 4, boost: [[56, 0], [56, 1], [56, 2], [56, 3]], cam0: [22.2, -1.6, 1.5, 0.5, 52], at: [38.2, 0.6, 2.8], follow: 0.35 },
  // next to the toy train
  train: { ...road, track: 'kurvenkurs', s: 53, warm: 44, n: 50, boost: [[56, 0], [60, 1], [64, 2]], cam0: [7.5, 1.6, 1.3, 1.3, 55], cam1: [5, -1.4, 1.1, 1.5, 55] },
  // out of the tunnel
  tun: { ...road, track: 'riesenrunde', s: 404, warm: 48, n: 50, boost: [[50, 0], [52, 1], [56, 2]], cam0: [7, 1.2, 1.3, 0.9, 60], cam1: [4.5, -1.2, 1.1, 0.9, 56] },
  // the loop on the Christmas track
  loop: { track: 'weihnachtsrunde', fixed: true, s: 262, warm: 118, n: 56, gaps: [0, 2, 4, 6], lats: road.lats, focus: 4, cam0: [18, -16, 5, 0.5, 34], cam1: [20, -15, 6, 0.5, 30], at: [281, 0, 11], follow: 0.9 },
  // forest
  wald: { ...road, track: 'waldkurs', s: 263, warm: 45, n: 50, boost: [[45, 0], [45, 1], [50, 2]], cam0: [5.5, 1.8, 1.1, 0.8, 48], cam1: [4.5, -1.4, 1, 0.8, 48] },
};

const godot = process.env.GODOT, out = path.join(OUT, 'kart');
if (!godot) throw new Error('Set GODOT to the console program of Godot 4.7.');
fs.mkdirSync(out, { recursive: true });
const names = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(SHOTS);
for (const name of names) {
  const { track, fps = 30, ...shot } = SHOTS[name], file = path.join(out, name + '.json');
  fs.writeFileSync(file, JSON.stringify({ name, ...shot }));
  execFileSync(godot, ['--path', repoDir('Toy Racer'), '--script', fileURLToPath(new URL('./kart-studio.gd', import.meta.url)), '--audio-driver', 'Dummy',
    '--windowed', '--resolution', '320x200', '--fixed-fps', String(fps), '--', '--smoke', '--seed=7', `--track=${track}`, '--players=1', '--control=full', '--input=skilled', '--ai=4', '--speed=1', '--seconds=9999',
    '--cast=paper_dino,paper_katze,paper_hase,paper_elch', '--karts=kart,rennwagen,oldtimer', `--shot=${file}`, `--out=${out}`], { stdio: 'ignore' });
  console.log(name, 'done');
}
if (names.includes('jump')) cover('kart', 'kart', 'jump', 19, 2);
if (Object.keys(SHOTS).every(n => names.includes(n))) cut('kart', 'kart', [['jump', 2, 46], ['train', 26, 48], ['tun', 4, 44], ['loop', 5, 45], ['wald', 2, 48]], 28);
