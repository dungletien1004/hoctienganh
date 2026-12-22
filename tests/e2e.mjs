// End-to-end smoke test in a real headless browser: `npm run e2e` (needs `npm run dev` running).
// Uses the Edge/Chrome already installed; set E2E_CHANNEL=chrome to switch.
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';

const url = process.env.E2E_URL ?? 'http://localhost:5173/';
mkdirSync('test-results', { recursive: true });
const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', args: ['--mute-audio', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
// Tests must be silent. --mute-audio does not reach OS text-to-speech, so stub speech as well.
await page.addInitScript(() => {
  speechSynthesis.speak = () => {};
  Object.defineProperty(window, 'AudioContext', { value: undefined });
  Object.defineProperty(window, 'webkitAudioContext', { value: undefined });
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const shot = (name) => page.screenshot({ path: `test-results/${name}.png` });

await page.goto(url);
await shot('01-title');
await page.getByRole('button', { name: /Bắt đầu/ }).click();
await page.getByRole('textbox').fill('Tester');
await page.getByRole('button', { name: /Xong/ }).click();
await page.getByRole('button', { name: /mới bắt đầu/ }).click();
await page.waitForTimeout(1500);
await shot('02-harbor');

await page.addScriptTag({ content: readFileSync('tests/e2e-autoplay.js', 'utf8') });
const result = await page.evaluate(() => window.__autoplay());
await page.waitForTimeout(800);
await shot('03-after-quests');

// wake every word to check zone unlocking and the fully coloured island
await page.evaluate(() => {
  const g = window.__game;
  document.querySelectorAll('.overlay .x').forEach((b) => b.click());
  for (const w of g.WORDS) if (w.zone && !g.save.awakened.includes(w.id)) { g.save.awakened.push(w.id); g.world.awaken(w.id); }
  g.commit();
  g.world.teleport(0, 20);
});
await page.waitForTimeout(2500);
await shot('04-village-coloured');
const perf = await page.evaluate(() => ({ drawCalls: window.__game.world.renderer.info.render.calls, triangles: window.__game.world.renderer.info.render.triangles }));

for (const name of ['Sổ tay', 'Bản đồ', 'Vườn', 'Tai thính', 'Hôm nay', 'Cửa hàng', 'Cài đặt']) {
  await page.getByRole('button', { name }).click();
  await page.waitForTimeout(300);
  await shot(`05-${name}`);
  await page.locator('.overlay .x').last().click();
}

await page.setViewportSize({ width: 390, height: 844 });
await page.reload();
await page.getByRole('button', { name: /Chơi tiếp/ }).click();
await page.waitForTimeout(1500);
await shot('06-phone');
await page.getByRole('button', { name: 'Sổ tay' }).click();
await page.waitForTimeout(300);
await shot('07-phone-notebook');

await browser.close();
console.log(JSON.stringify({ ...result, perf, pageErrors: errors.slice(0, 10) }, null, 2));
if (result.done !== result.total || errors.length || result.errors.length) process.exit(1);
