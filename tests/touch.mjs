// Fingers, not teleports: on an emulated phone, real touch events drive the stick and tap the ground to reach
// answers lying on the ground. `npm run e2e:touch` (dev server running, E2E_URL as for the other tests).
// An emulated phone is not a phone: it says the controls work, not that they feel right.
import { chromium } from 'playwright-core';

const url = process.env.E2E_URL ?? 'http://localhost:5173/', ROUNDS = 6;
setTimeout(() => { console.log('  FAIL gave up: the run took too long'); process.exit(1); }, 4 * 60_000).unref();
const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', args: ['--mute-audio', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const context = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
const page = await context.newPage(), fails = [], errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.addInitScript(() => { speechSynthesis.speak = () => {}; for (const k of ['AudioContext', 'webkitAudioContext']) Object.defineProperty(window, k, { value: undefined }); });
await page.goto(url, { timeout: 120000 });
await page.getByRole('button', { name: /Bắt đầu/ }).tap();
await page.getByRole('textbox').fill('Touch');
await page.getByRole('button', { name: /Xong/ }).tap();
await page.getByRole('button', { name: /mới bắt đầu/ }).tap();
const cdp = await context.newCDPSession(page);
const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
await page.evaluate(() => { const g = window.__game; g.world.onWisp = () => {}; for (const w of g.WORDS) if (w.zone && !g.save.awakened.includes(w.id)) g.save.awakened.push(w.id); g.commit(); });

/** a grammar round on the ground, begun afresh; returns the right answer's index */
const begin = () => page.evaluate(async () => {
  const g = window.__game, q = g.QUESTS.find((x) => x.id === 'q_farm'), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  [...document.querySelectorAll('.tracker button')].find((b) => /^Thôi/.test(b.textContent))?.click();
  g.world.teleport(...g.SPOT_POS.garden);
  await sleep(600);
  g.save.quest = { id: q.id, step: q.steps.findIndex((s) => s.type === 'practice' && s.drills?.length === 1 && !s.words?.length) };
  void g.runQuest(q);
  for (let i = 0; i < 20 && !g.world.answerPositions().length; i++) { [...document.querySelectorAll('.overlay button')].find((b) => /^(Bắt đầu →|Mình nhớ rồi)/.test(b.textContent))?.click(); await sleep(120); }
  const t0 = performance.now(); let frames = 0; while (performance.now() - t0 < 1000) { await new Promise((r) => requestAnimationFrame(r)); frames++; } return { want: g.activity().asks().stone, clock: g.world.clock, frames };
});
const look = (want) => page.evaluate((want) => {
  const g = window.__game, w = g.world, a = w.answerPositions().find((x) => x.i === want), asks = g.activity()?.asks?.();
  if (!a) return { done: true, right: asks?.stone === -1, clock: w.clock };
  const dx = a.x - w.pos.x, dz = a.z - w.pos.z, d = Math.hypot(dx, dz), sin = Math.sin(w.camYaw), cos = Math.cos(w.camYaw);
  const p = w.pos.clone().set(a.x, 0, a.z).project(w.camera);
  // `spoilt`: another answer was stood on first and taken away
  return { d, x: (dx * cos - dz * sin) / d, y: (-dx * sin - dz * cos) / d, px: ((p.x + 1) / 2) * innerWidth, py: ((1 - p.y) / 2) * innerHeight, spoilt: !!document.querySelector('.tracker .why'), clock: w.clock };
}, want);

const times = { stick: [], tap: [] }, fps = [];
let wrongFirst = 0;
for (let n = 0; n < ROUNDS; n++) {
  const way = n % 2 ? 'tap' : 'stick', { want, clock, frames } = await begin(); fps.push(frames);
  const box = await page.locator('.stick').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  let s = await look(want), held = false, tapped = 0;
  const end = Date.now() + 25_000;
  while (!s.done && !s.spoilt && Date.now() < end) {
    if (way === 'stick') {
      // let go on arrival, as a thumb would
      if (s.d < 1.1) { if (held) { await touch('touchEnd'); held = false; } } else {
        const x = cx + s.x * box.width * 0.45, y = cy - s.y * box.height * 0.45;
        if (!held) { await touch('touchStart', cx, cy); held = true; }
        await touch('touchMove', x, y);
      }
    } else if (s.d > 1.2 && Date.now() - tapped > 1800) {
      tapped = Date.now();
      await touch('touchStart', s.px, s.py);
      await touch('touchEnd');
    }
    await page.waitForTimeout(60);
    s = await look(want);
  }
  if (held) await touch('touchEnd');
  if (s.done && s.right) times[way].push(Math.round((s.clock - clock) * 10) / 10);
  else if (s.spoilt) wrongFirst++;
  else fails.push(`round ${n + 1} (${way}): did not reach the answer, ${s.d?.toFixed(1)} away`);
  await page.waitForTimeout(150);
}
await page.screenshot({ path: 'test-results/touch.png' });
await browser.close();
if (!times.stick.length || !times.tap.length) fails.push('one way of moving never got to an answer');
console.log(JSON.stringify({ gameSeconds: times, fps, wrongFirst, fails, errors }));
process.exit(fails.length || errors.length ? 1 : 0);
