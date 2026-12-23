// Five simulated players, each a different learner, play through the real interface: `node tests/playtest.mjs`
// (dev server running, E2E_URL as for the other tests; ONLY=<name> runs one). Results go to test-results/playtest-*.json.
// They are scripts, not people: see the notes at the top of tests/playtest-bot.js before reading anything into the numbers.
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const url = process.env.E2E_URL ?? 'http://localhost:5173/';
mkdirSync('test-results', { recursive: true });
setTimeout(() => { console.log('  FAIL gave up: the run took too long'); process.exit(1); }, 25 * 60_000).unref();

const phone = { width: 360, height: 640 }, desk = { width: 1280, height: 800 };
/** `acc`: share of right answers at the player's own level. `careful`: takes the run-up before a steep quest. `curious`: stops at signs. */
const PEOPLE = [
  { name: 'Lan', about: 'mất gốc, điện thoại, cẩn thận', level: 'PreA1', acc: 0.6, careful: true, curious: 0.5, view: phone, seed: 11 },
  { name: 'Hung', about: 'mất gốc, máy tính, nóng vội, hay đoán', level: 'PreA1', acc: 0.45, careful: false, curious: 0.1, view: desk, seed: 22 },
  { name: 'Mai', about: 'học lại sau nhiều năm, khoảng A2, điện thoại', level: 'A2', acc: 0.7, careful: true, curious: 0.6, view: { width: 390, height: 844 }, seed: 33 },
  { name: 'Tuan', about: 'đi làm, khoảng B1, máy tính, ít thời gian', level: 'B1', acc: 0.8, careful: false, curious: 0.3, view: desk, seed: 44 },
  { name: 'Vy', about: 'khá, khoảng B2–C1, máy tính', level: 'C1', acc: 0.9, careful: false, curious: 0.7, view: desk, seed: 55 },
].filter((p) => !process.env.ONLY || process.env.ONLY === p.name);

async function play(person) {
  const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', args: ['--mute-audio', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: person.view, hasTouch: person.view.width < 500 });
  // silent, and what would have been said is kept so the player can "hear" it
  await page.addInitScript(() => {
    window.__said = [];
    speechSynthesis.speak = (u) => { window.__said.push(u.text); };
    Object.defineProperty(window, 'AudioContext', { value: undefined });
    Object.defineProperty(window, 'webkitAudioContext', { value: undefined });
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url, { timeout: 120000 });
  await page.getByRole('button', { name: /Bắt đầu/ }).click();
  await page.getByRole('textbox').fill(person.name);
  await page.getByRole('button', { name: /Xong/ }).click();
  await page.getByRole('button', { name: person.level === 'PreA1' ? /mới bắt đầu/ : /kiểm tra/ }).click();
  await page.addScriptTag({ content: readFileSync('tests/playtest-bot.js', 'utf8') });
  const result = await page.evaluate((cfg) => window.__persona(cfg), { ...person, minutes: Number(process.env.MINUTES ?? 30), mic: false, games: process.env.GAMES !== '0' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: `test-results/playtest-${person.name}.png` });
  await browser.close();
  const out = { about: person.about, ...result, pageErrors: errors.slice(0, 8) };
  writeFileSync(`test-results/playtest-${person.name}.json`, JSON.stringify(out, null, 2));
  console.log(`${person.name}: ${result.minutes} phút, ${result.end.quests} nhiệm vụ, ${result.end.awakened} từ, mức ${result.end.level}, lỗi trang ${errors.length}`);
  return out;
}

// two browsers at a time: the machine is in use
const all = [];
for (let i = 0; i < PEOPLE.length; i += 2) all.push(...await Promise.all(PEOPLE.slice(i, i + 2).map(play)));
writeFileSync('test-results/playtest-all.json', JSON.stringify(all, null, 2));
