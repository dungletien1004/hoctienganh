// The first minutes of a new player, by mouse and by finger, plus two ways a save used to be lost.
// `npm run e2e:first` (dev server or preview running, E2E_URL as for the other tests). Uses only what is on the screen, no teleports.
import { chromium } from 'playwright-core';

const url = process.env.E2E_URL ?? 'http://localhost:5173/', KEY = 'echo-isle-save';
setTimeout(() => { console.log('  FAIL gave up: the run took too long'); process.exit(1); }, 4 * 60_000).unref();
const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', args: ['--mute-audio', '--use-gl=angle', ...(process.env.E2E_GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] });
const fails = [], silent = () => { speechSynthesis.speak = () => {}; for (const k of ['AudioContext', 'webkitAudioContext']) Object.defineProperty(window, k, { value: undefined }); };
const open = async (opts) => {
  const context = await browser.newContext(opts), page = await context.newPage();
  await context.addInitScript(silent);
  page.on('pageerror', (e) => fails.push('page error: ' + e.message));
  await page.goto(url, { timeout: 120000 });
  return { context, page };
};
const saved = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);

async function newcomer(name, opts, press) {
  const { context, page } = await open(opts), bad = (t) => fails.push(`${name}: ${t}`), t0 = Date.now();
  const on = (re) => page.getByRole('button', { name: re });
  const hit = async (re, ms = 8000) => { await on(re).first().waitFor({ timeout: ms }); await press(on(re).first()); };
  await hit(/Bắt đầu/);
  await hit(/mới bắt đầu/);
  await page.locator('.coach').waitFor({ timeout: 8000 }).catch(() => bad('no line from Momo'));
  const first = await page.locator('.aim').boundingBox();
  if (!first || first.y > opts.viewport.height * 0.6) bad('the first person to meet is not ahead: ' + JSON.stringify(first));
  if ((await page.locator('.menu-btn:visible').count()) > 1) bad('more than one menu button in the first minute');
  await hit(/Tới đó/);
  await hit(/Nói chuyện với Captain Marlo/, 15000);
  // a wrong answer first: it is explained and can be tried again
  await hit(/^Goodbye/);
  if (!(await page.locator('.overlay').innerText()).includes('khi chia tay')) bad('a wrong first answer was not explained');
  await hit(/^Hello/);
  await hit(/^Tiếp/);
  // sent off to the boat, a new player talks to the captain once more: he says it again
  await hit(/Nói chuyện với Captain Marlo/);
  if (!(await page.locator('#toasts').innerText()).includes('Go to the boat')) bad('talking again in the middle of the errand led nowhere');
  await hit(/Tới đó/, 8000);
  let rings = 0;
  for (let i = 0; i < 40 && !(await page.locator('.overlay .prompt').filter({ hasText: 'Chào hòn đảo' }).count()); i++) {
    // answers laid on the ground: all three have to be on the open part of the screen, and a tap on one has to count
    if (!rings && (await page.evaluate(() => window.__game?.world.answerPositions().length ?? 0))) {
      await page.waitForTimeout(1500);
      const at = await page.evaluate(() => { const w = window.__game.world, top = document.querySelector('.tracker').getBoundingClientRect().bottom;
        return w.answerPositions().map((a) => { const v = w.pos.clone().set(a.x, 0.1, a.z).project(w.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, top }; }); });
      rings = at.filter((p) => p.x > 0 && p.x < opts.viewport.width && p.y < opts.viewport.height && (opts.viewport.width > 600 || p.y > p.top)).length;
      if (rings < 3) bad(`only ${rings} of three answers on the ground can be seen: ${JSON.stringify(at)}`);
      await page.screenshot({ path: `test-results/first-${name}-answers.png` });
      if (at[0]) await (opts.hasTouch ? page.touchscreen.tap(at[0].x, at[0].y) : page.mouse.click(at[0].x, at[0].y));
      const there = await page.waitForFunction((n) => window.__game.world.answerPositions().length !== n || window.__game.world.answerAt() >= 0, at.length, { timeout: 6000 }).catch(() => null);
      if (!there) bad('a tap on an answer on the ground led nowhere');
      await page.waitForTimeout(600);
    }
    const step = await page.evaluate(() => {
      const seen = (b) => b && !b.disabled && b.offsetParent;
      const inside = [...document.querySelectorAll('.overlay button')].filter(seen);
      const say = (re, list) => list.find((b) => re.test(b.textContent));
      const naming = document.querySelector('.overlay input[type=text]');
      const next = say(/^(Bắt đầu →|Mình nhớ rồi|Tiếp|Xong →|Hoàn thành)/, inside);
      if (next) { next.click(); return naming ? 'named' : 'next'; }
      // the card says boat and red: a player who has just read it picks those
      const pick = say(/thuyền|màu đỏ|^(boat|red)$/, inside);
      if (pick) { pick.click(); return 'pick'; }
      const out = [...document.querySelectorAll('.hud button')].filter(seen);
      const b = say(/Chọn vật này|📋 Bảng/, out.filter((x) => !/Bảng/.test(x.textContent) || document.querySelector('.tracker .prompt'))) ?? say(/Tới đó/, out);
      b?.click();
      return b ? b.textContent : '';
    });
    await page.waitForTimeout(step ? 350 : 600);
  }
  if (!rings && (await page.evaluate(() => !!window.__game))) bad('no answers were laid on the ground in the first quest');
  const end = await page.locator('.overlay').innerText().catch(() => '');
  if (!/Xong nhiệm vụ/.test(end) || !/boat/.test(end) || !/Pip/.test(end)) bad('the first quest did not end with what was learned and what comes next: ' + end.slice(0, 80));
  await page.screenshot({ path: `test-results/first-${name}.png` });
  const seconds = Math.round((Date.now() - t0) / 1000);
  await hit(/Đi tiếp/);
  await hit(/Nói chuyện với Pip/, 20000).catch(() => bad('“go on” did not lead to the next person'));
  const s = await saved(page);
  if (s.questsDone[0] !== 'q_arrival' || !s.guided || !s.name) bad('the save does not know the first steps are done');
  await context.close();
  return seconds;
}

async function saves() {
  // an older tab must not write over a newer one
  const { context, page } = await open({ viewport: { width: 900, height: 600 } });
  await page.getByRole('button', { name: /Bắt đầu/ }).click();
  await page.getByRole('button', { name: /mới bắt đầu/ }).click();
  await page.waitForTimeout(400);
  const two = await context.newPage();
  await two.goto(url);
  await two.getByRole('button', { name: /Chơi tiếp/ }).click();
  await two.waitForTimeout(400);
  if (!(await page.getByText('Đảo đang mở ở một tab khác').count())) fails.push('two tabs: the older one plays on');
  await two.evaluate((k) => { const s = JSON.parse(localStorage.getItem(k)); s.coins = 777; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
  await page.close();
  if ((await saved(two)).coins !== 777) fails.push('two tabs: closing the older one wrote its old save');
  await context.close();
  // a save cut short is kept, and said to be kept
  for (const [name, text] of [['cut short', '{"v":1,"coins":77'], ['newer', '{"v":99,"coins":77}']]) {
    const d = await open({ viewport: { width: 900, height: 600 } });
    await d.page.evaluate(([k, t]) => localStorage.setItem(k, t), [KEY, text]);
    await d.page.reload();
    if (!(await d.page.getByText('File lưu cũ không đọc được').count())) fails.push(`${name} save: nothing said`);
    await d.page.getByRole('button', { name: /Bắt đầu/ }).click();
    await d.page.getByRole('button', { name: /mới bắt đầu/ }).click();
    await d.page.waitForTimeout(200);
    if ((await d.page.evaluate((k) => localStorage.getItem(`${k}-backup`), KEY)) !== text) fails.push(`${name} save: no copy was kept`);
    await d.context.close();
  }
}

const desk = newcomer('desk', { viewport: { width: 1280, height: 720 } }, (b) => b.click());
const phone = newcomer('phone', { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }, (b) => b.tap());
const [d, p] = await Promise.all([desk, phone, saves()].map((x) => x.catch((e) => { fails.push(String(e.message).split('\n').slice(0, 3).join(' ')); })));
await browser.close();
console.log(JSON.stringify({ secondsToFirstQuest: { desk: d, phone: p }, fails }));
process.exit(fails.length ? 1 : 0);
