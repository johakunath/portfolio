// Recipe Compass: still (suggestion list) and clip (quiz -> fridge -> suggestions).
// The OpenAI call is stubbed with five invented dishes; photos use the app's built-in category pictures
// (photo_mode=symbol), because Openverse rate-limits automated requests. Run: node recipe.mjs
import { serve, launch, recorder, still, sleep, OUT, repoDir } from './lib.mjs';
const srv = await serve(repoDir('recipe-compass'), 8101);
const { browser, page } = await launch();
const recipes = [
  { emoji: '🍝', name: 'Zitronen-Zucchini-Pasta', tagline: 'frisch, cremig, ein Topf', minutes: 20, difficulty: 'einfach', category: 'pasta', fridgeUsed: ['Zucchini', 'Zitrone'], photoQuery: 'lemon zucchini pasta', source: '' },
  { emoji: '🍚', name: 'Zucchini-Risotto mit Feta', tagline: 'cremig mit salziger Note', minutes: 30, difficulty: 'mittel', category: 'reis', fridgeUsed: ['Zucchini', 'Feta', 'Zitrone'], photoQuery: 'zucchini risotto', source: '' },
  { emoji: '🥗', name: 'Ofengemüse mit Feta', tagline: 'alles aufs Blech', minutes: 25, difficulty: 'einfach', category: 'gemuese', fridgeUsed: ['Zucchini', 'Feta'], photoQuery: 'roasted vegetables feta', source: '' },
  { emoji: '🌯', name: 'Feta-Zucchini-Wraps', tagline: 'schnell aus der Hand', minutes: 15, difficulty: 'einfach', category: 'wrap', fridgeUsed: ['Feta', 'Zucchini'], photoQuery: 'vegetable wrap', source: '' },
  { emoji: '🍲', name: 'Zucchinisuppe mit Zitrone', tagline: 'leicht und wärmend', minutes: 25, difficulty: 'einfach', category: 'suppe', fridgeUsed: ['Zucchini', 'Zitrone'], photoQuery: 'zucchini soup', source: '' }
];
await page.route('https://api.openai.com/**', async route => {
  await sleep(1300);
  const text = JSON.stringify({ recipes });
  const chunks = text.match(/.{1,40}/gs).map(c => 'data: ' + JSON.stringify({ choices: [{ delta: { content: c } }] }) + '\n\n').join('') + 'data: [DONE]\n\n';
  await route.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream', 'access-control-allow-origin': '*' }, body: chunks });
});
await page.addInitScript(() => { localStorage.setItem('openai_api_key', 'sk-demo'); localStorage.setItem('photo_mode', 'symbol'); localStorage.setItem('theme', 'light'); });
await page.goto('http://127.0.0.1:8101/'); await page.waitForLoadState('networkidle'); await sleep(800);
await page.screenshot({ path: OUT + '/recipe-start.png' });
await page.click('text=Los geht');
let rec;
for (let i = 0; i < 14; i++) {
  if (!(await page.isVisible('#screen-quiz.active'))) break;
  if (i === 4) { rec = await recorder(page); await rec.start(); await sleep(400); }
  await page.waitForFunction(() => [...document.querySelectorAll('#screen-quiz .choice-img')].every(i => i.complete), null, { timeout: 8000 }).catch(() => {});
  await sleep(i < 4 ? 100 : 450);
  await page.click(i === 1 ? '#choice-b' : '#choice-a');
  await sleep(380);
  if (0) await page.screenshot({ path: `${OUT}/recipe-q${i}.png` });
}
await sleep(300);
await page.click('#fridge-input'); await page.keyboard.type('Zucchini, Feta, Zitrone', { delay: 30 });
await sleep(400);
await page.click('text=Rezepte finden');
await page.waitForSelector('#results-list .result-card:not(.is-skeleton)', { timeout: 10000 });
await page.waitForFunction(() => [...document.querySelectorAll('#results-list img')].every(i => i.complete), null, { timeout: 8000 }).catch(() => {});
await sleep(1800);
console.log('t end', rec.mark());
await rec.stop('recipe', { from: 0, len: 8 });
await still(page, 'recipe');
await browser.close(); srv.close();
