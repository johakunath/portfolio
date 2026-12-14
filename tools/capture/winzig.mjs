// Winzig im Altbau still and clip: giant slippers, rubber duck, toy train and the cat, filmed by WinzigFilm.cs.
// The project has no public repo: it is expected next to this folder as "Winzig im Altbau". Needs a GPU, the Unity
// version of the project, and UNITY set to Unity.exe. Works in a private copy of the project (about 3.5 GB, made once,
// in out/winzig-project or WINZIG_COPY) under another product name, so saved games and settings are never touched.
// Takes a few minutes. Run: UNITY=<path to Unity.exe> node winzig.mjs [feet duck train cat]   (no names: everything)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { OUT, cut, cover, repoDir } from './lib.mjs';

const unity = process.env.UNITY, copy = process.env.WINZIG_COPY || path.join(OUT, 'winzig-project');
if (!unity) throw new Error('Set UNITY to Unity.exe.');
if (!fs.existsSync(copy)) for (const d of ['Assets', 'Packages', 'ProjectSettings', 'Library']) fs.cpSync(repoDir('Winzig im Altbau', d), path.join(copy, d), { recursive: true });
const settings = path.join(copy, 'ProjectSettings/ProjectSettings.asset');
fs.writeFileSync(settings, fs.readFileSync(settings, 'utf8').replace(/^( {2}companyName: ).*$/m, '$1FilmCopy').replace(/^( {2}productName: ).*$/m, '$1WinzigFilm'));
fs.copyFileSync(new URL('./WinzigFilm.cs', import.meta.url), path.join(copy, 'Assets/Game/Editor/WinzigFilm.cs'));

const all = ['feet', 'duck', 'train', 'cat'], names = process.argv.length > 2 ? process.argv.slice(2) : all;
const out = path.join(OUT, 'winzig');
fs.mkdirSync(out, { recursive: true });
execFileSync(unity, ['-batchmode', '-projectPath', copy, '-logFile', path.join(OUT, 'winzig.log'), '-executeMethod', 'Winzig.EditorTools.WinzigFilm.Run', '-filmout', out, '-shots', names.join(',')]);
if (names.includes('cat')) cover('winzig', 'winzig', 'cat', 40, 2);
if (all.every(n => names.includes(n))) cut('winzig', 'winzig', [['feet', 14, 78], ['train', 4, 43], ['duck', 6, 47], ['cat', 10, 61]], 26);
