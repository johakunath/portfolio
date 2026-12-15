// Body Explorer: skeleton off, turn the body, search the liver, isolate it. Needs a GPU (3D).
// Build first: npm ci && npx vite build --base ./ in body-explorer. Run: node body.mjs
import { serve, launch, recorder, still, sleep, repoDir } from './lib.mjs';
const srv = await serve(repoDir('body-explorer', 'dist'), 8113);
const { browser, page } = await launch({ gpu: true });
await page.goto('http://127.0.0.1:8113/');
await page.getByRole('navigation').waitFor({ timeout: 60000 }); await sleep(3000);
const rec = await recorder(page); await rec.start(); await sleep(700);
await page.getByRole('button', { name: 'Skelett', exact: true }).click(); await sleep(1100);
// Turn the body with a drag on the 3D view.
await page.mouse.move(720, 330); await page.mouse.down();
for (let i = 1; i <= 20; i++) { await page.mouse.move(720 + i * 6, 330); await sleep(30); }
await page.mouse.up(); await sleep(500);
await page.getByRole('combobox').click(); await page.keyboard.type('Leber', { delay: 110 }); await sleep(600);
await page.getByRole('option').first().click(); await sleep(1900);
await page.getByRole('button', { name: 'Freistellen' }).click(); await sleep(1700);
console.log('end', rec.mark());
await rec.stop('body', { from: 0.3, len: 8 });
// Still: the digestive organs listed one by one, the stomach selected.
await page.reload(); await page.getByRole('navigation').waitFor({ timeout: 60000 }); await sleep(2500);
await page.getByRole('button', { name: 'Skelett', exact: true }).click();
await page.getByRole('button', { name: 'Verdauung: Teile anzeigen' }).click(); await sleep(500);
await page.getByRole('button', { name: 'Magen', exact: true }).click(); await sleep(2500);
await still(page, 'body');
await browser.close(); srv.close();
