// German check. Git runs it on every commit (.githooks/commit-msg, switched on by
// "git config core.hooksPath .githooks"; Claude Code does that at session start). By hand: node tools/i18n/check.mjs
// 1. Every page text in index.html (data-i18n, data-i18n-alt) has a German entry in i18n.js, and
//    every German entry belongs to a page text.
// 2. Every shelf tile in projects.js has German desc and special, and its tag and note are translated.
// 3. Wherever the English text changed, the German one changed too: in the commit (--staged,
//    compared with the last commit), or on the branch (by hand, compared with main).
//    If the German really needs no change, name the text after "i18n-ok:" in the commit message,
//    e.g. "i18n-ok: hero.text, project:ruin.special", or pass --ok hero.text,project:ruin.special.
// --staged checks the files as staged for the commit; --msg <file> also reads i18n-ok from that file.
// Exit code 1 lists what is missing. Dev only, never loaded by the page.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const git = (cmd) => execSync('git ' + cmd, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const okArg = process.argv.indexOf('--ok');
const ok = new Set((okArg > 0 ? process.argv[okArg + 1] || '' : '').split(/[\s,]+/).filter(Boolean));
const staged = process.argv.includes('--staged');
const msgArg = process.argv.indexOf('--msg');
const addOk = (text) => { for (const m of text.matchAll(/i18n-ok:([^\n]*)/g)) m[1].split(/[\s,]+/).filter(Boolean).forEach((k) => ok.add(k)); };
if (msgArg > 0) addOk(readFileSync(process.argv[msgArg + 1], 'utf8'));

function parse(html, i18n, projects) {
  const en = {};
  for (const m of html.matchAll(/<(\w+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>/g)) {
    const end = html.indexOf('</' + m[1] + '>', m.index + m[0].length);
    en[m[2]] = html.slice(m.index + m[0].length, end).trim();
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const key = /data-i18n-alt="([^"]+)"/.exec(m[0]);
    if (key) en[key[1]] = (/\balt="([^"]*)"/.exec(m[0]) || [])[1] || '';
  }
  en.title = (/<title>([\s\S]*?)<\/title>/.exec(html) || [])[1] || '';
  const obj = (name) => {
    const m = new RegExp('var ' + name + ' = (\\{[\\s\\S]*?\\});').exec(i18n);
    if (!m) throw new Error('i18n.js: ' + name + ' not found');
    return new Function('return ' + m[1])();
  };
  const win = {};
  new Function('window', projects)(win);
  return { en, de: obj('DE'), kind: obj('KIND'), note: obj('NOTE'), projects: win.PROJECTS };
}

const read = (f) => (staged ? git(`show :${f}`) : readFileSync(join(root, f), 'utf8'));
const now = parse(read('index.html'), read('i18n.js'), read('projects.js'));
const errors = [];

for (const k of Object.keys(now.en)) if (!now.de[k]) errors.push(`${k}: no German text in i18n.js`);
for (const k of Object.keys(now.de)) if (!(k in now.en)) errors.push(`${k}: German text in i18n.js, but no data-i18n="${k}" in index.html`);
for (const p of now.projects) {
  for (const f of ['desc', 'special']) if (p[f] && !(p.de && p.de[f])) errors.push(`project:${p.slug}.${f}: no German text in projects.js (de.${f})`);
  if (p.kind && !now.kind[p.kind]) errors.push(`project:${p.slug}: tag "${p.kind}" missing in KIND in i18n.js`);
  if (p.note && !now.note[p.note]) errors.push(`project:${p.slug}: note "${p.note}" missing in NOTE in i18n.js`);
}

let base = null;
if (staged) { try { base = git('rev-parse HEAD').trim(); } catch (e) { /* first commit */ } }
else for (const ref of ['origin/main', 'main']) {
  try { base = git(`merge-base HEAD ${ref}`).trim(); break; } catch (e) { /* try next */ }
}
if (base) {
  if (!staged) addOk(git(`log --format=%B ${base}..HEAD`));
  const old = parse(git(`show ${base}:index.html`), git(`show ${base}:i18n.js`), git(`show ${base}:projects.js`));
  for (const k of Object.keys(now.en)) {
    if (k in old.en && old.en[k] !== now.en[k] && old.de[k] === now.de[k] && !ok.has(k))
      errors.push(`${k}: English changed, German did not`);
  }
  const oldBySlug = Object.fromEntries(old.projects.map((p) => [p.slug, p]));
  for (const p of now.projects) {
    const o = oldBySlug[p.slug];
    if (!o) continue;
    for (const f of ['desc', 'special']) {
      const key = `project:${p.slug}.${f}`;
      if (o[f] !== p[f] && (o.de || {})[f] === (p.de || {})[f] && !ok.has(key)) errors.push(`${key}: English changed, German did not`);
    }
  }
} else {
  console.log('German check: main not found, skipped the comparison with main.');
}

if (errors.length) {
  console.error('German check failed:\n- ' + errors.join('\n- '));
  console.error('Update the German text (page: i18n.js, tiles: de in projects.js). If German really needs no change, add "i18n-ok: <key>" to the commit message.');
  process.exit(1);
}
console.log('German check passed.');
