// End-to-end smoke test in a real headless browser: `npm run e2e` (needs `npm run dev` running).
// Uses the Edge/Chrome already installed; set E2E_CHANNEL=chrome to switch.
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync } from 'node:fs';

const url = process.env.E2E_URL ?? 'http://localhost:5173/';
mkdirSync('test-results', { recursive: true });
// a hung run must end by itself: killing it from outside can leave the browser behind on Windows
let stage = 'start';
setTimeout(() => { console.log(`  FAIL gave up: the run took too long (after ${stage})`); process.exit(1); }, 15 * 60_000).unref();
const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', args: ['--mute-audio', '--use-gl=angle', ...(process.env.E2E_GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] });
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
const shot = (name) => { stage = name; return page.screenshot({ path: `test-results/${name}.png` }); };

await page.goto(url, { timeout: 120000 }); // the first load is slow while the machine is busy
await shot('01-title');
await page.getByRole('button', { name: /Bắt đầu/ }).click();
await page.getByRole('button', { name: /mới bắt đầu/ }).click();
await page.waitForTimeout(1500);
await shot('02-harbor');
// random wisp encounters would interrupt scripted clicks
// so would a cart tipping over at a random moment (it has its own test in e2e-games)
await page.evaluate(() => { window.__game.world.onWisp = () => {}; window.__game.world.spill = () => false; });

for (const stage of ['card', 'question']) {
  await page.evaluate(() => {
    const g = window.__game;
    const w = g.world.wordPositions().find((p) => !p.awake);
    g.world.teleport(w.x, w.z);
  });
  await page.getByRole('button', { name: /Đánh thức/ }).click();
  if (stage === 'question') await page.getByRole('button', { name: /Mình nhớ rồi/ }).click();
  await page.locator('.overlay .x').click();
  await page.waitForTimeout(200);
  if (await page.evaluate(() => window.__game.busy())) errors.push(`closing the ${stage} left the game busy`);
}
// two families in three are woken on foot, with no panel: walk up to each thing to meet it, then each name is said
const outside = await page.evaluate(() => {
  const g = window.__game;
  for (const w of g.WORDS.filter((x) => x.zone === 'harbor' && x.icon).slice(0, 2)) if (!g.save.awakened.includes(w.id)) { g.save.awakened.push(w.id); g.world.awaken(w.id); }
  g.commit();
  const w = g.world.wordPositions().find((p) => !p.awake);
  g.world.teleport(w.x, w.z);
  return g.save.awakened.length;
});
const goTo = (id) => page.evaluate((id) => { const g = window.__game; const w = g.world.wordPositions().find((p) => p.id === id); g.world.teleport(w.x, w.z); }, id);
/** start a round at the grey thing the player stands on and meet all three; returns their ids */
const meetAll = async () => {
  await page.waitForTimeout(150); // the button still speaks of the last place until a frame has been drawn
  await page.getByRole('button', { name: /Đánh thức/ }).click();
  await page.waitForTimeout(400);
  // every other round brings one common word that stands nowhere on the island: a card and one question
  if (await page.locator('.overlay').getByText('Một từ hay dùng').count()) {
    await page.getByRole('button', { name: /Mình nhớ rồi/ }).click();
    await page.locator('.overlay .option').first().click();
    await page.locator('.overlay').getByRole('button', { name: /Tiếp tục/ }).click();
    await page.waitForTimeout(400);
  }
  if (await page.locator('.overlay').count()) errors.push('a panel opened for a round on foot: ' + (await page.locator('.overlay').first().innerText()).slice(0, 90));
  const ids = await page.evaluate(() => [...window.__game.world.calling]);
  if (!(await page.evaluate(() => document.querySelector('.tracker').textContent.includes('(1/3)')))) errors.push('the thing the round began on was not met: ' + (await page.locator('.tracker').innerText()));
  for (const id of ids) {
    await goTo(id);
    await page.waitForTimeout(300);
    const hello = page.getByRole('button', { name: /Gặp vật này/ });
    if (await hello.count()) await hello.click();
  }
  await page.waitForTimeout(200);
  return ids;
};
const called = await meetAll();
if (called.length !== 3 || !(await page.evaluate(() => document.querySelector('.tracker').textContent.includes('(3/3)')))) errors.push('the three things were not all met: ' + called);
if ((await page.evaluate(() => window.__game.save.awakened.length)) !== outside) errors.push('meeting a thing woke it');
await page.locator('.tracker').getByRole('button', { name: /Sẵn sàng/ }).click();
if (!(await page.evaluate(() => document.querySelector('.tracker').textContent.includes('Gọi đúng tên')))) errors.push('no calling after the meeting');
await page.locator('.tracker').getByRole('button', { name: /Chữ/ }).click();
const asked = () => page.evaluate(() => { const g = window.__game; const en = document.querySelector('.tracker').textContent.match(/“(.+?)”/)?.[1]; return g.WORDS.find((w) => w.en === en && g.world.calling.has(w.id))?.id; });
// one wrong pick first: it must not wake anything
const first = await asked();
await goTo(called.find((id) => id !== first));
await page.waitForTimeout(300);
await page.getByRole('button', { name: /Chọn vật này/ }).click();
if ((await page.evaluate(() => window.__game.save.awakened.length)) !== outside) errors.push('a wrong pick woke a word');
await shot('14-calling');
for (let i = 0; i < 3; i++) {
  await page.locator('.tracker').getByRole('button', { name: /Chữ/ }).click({ timeout: 1500 }).catch(() => {});
  const id = await asked();
  if (!id) { errors.push('calling round lost its word at ' + i); break; }
  await goTo(id);
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: /Chọn vật này/ }).click();
}
await page.waitForTimeout(300);
if ((await page.evaluate(() => window.__game.save.awakened.length)) !== outside + 3 || (await page.evaluate(() => !!window.__game.activity()))) errors.push('calling round did not wake its three words');

// a round the player walks away from is dropped, and nothing is woken
await page.evaluate(() => { const g = window.__game; const w = g.world.wordPositions().find((p) => !p.awake); g.world.teleport(w.x, w.z); });
await meetAll();
if (!(await page.evaluate(() => !!window.__game.activity()))) errors.push('the second calling round did not start');
await page.evaluate(() => window.__game.world.teleport(0, -40));
await page.waitForTimeout(500);
if (await page.evaluate(() => !!window.__game.activity() || window.__game.world.calling.size > 0)) errors.push('a calling round walked away from was not dropped');
if ((await page.evaluate(() => window.__game.save.awakened.length)) !== outside + 3) errors.push('walking away from a calling round woke words');
await page.evaluate(() => window.__game.world.teleport(0, 58));

// a quest above the player's level is announced once, with a run-up on offer
await page.evaluate(() => { const g = window.__game; g.offerQuest(g.QUESTS.find((q) => q.id === 'q_cafe')); });
const steep = await page.locator('.overlay').innerText().catch(() => '');
if (!/cao hơn mức của bạn/.test(steep) || !/Luyện \d câu trước/.test(steep)) errors.push('no warning before a steep quest: ' + steep.slice(0, 80));
await page.getByRole('button', { name: 'Cứ làm luôn' }).click();
await page.waitForTimeout(200);
if ((await page.evaluate(() => window.__game.save.quest?.id)) !== 'q_cafe') errors.push('the steep quest did not start');
await page.evaluate(() => { document.querySelectorAll('.overlay .x').forEach((b) => b.click()); window.__game.save.quest = null; });
await page.waitForTimeout(200);
// the writing step of a task above the player shows a model sentence
await page.evaluate(() => { const g = window.__game; const q = g.QUESTS.find((x) => x.id === 'q_side_fountain'); g.save.quest = { id: q.id, step: q.steps.findIndex((s) => s.type === 'write') }; void g.runQuest(q); });
await page.waitForTimeout(200);
if (!(await page.locator('.overlay .model').isVisible().catch(() => false))) errors.push('no model sentence in the writing step');
await page.evaluate(() => { document.querySelectorAll('.overlay .x').forEach((b) => b.click()); window.__game.save.quest = null; });
await page.waitForTimeout(200);

// a strong player: a bad run of answers does not lower the level shown during the sitting, and once
// nothing is left at their level the tracker offers the tower and the games, not the beginner's quests
const strong = await page.evaluate(async () => {
  const g = window.__game, keep = { placed: g.save.placed, done: [...g.save.questsDone], grammar: [...g.save.evidence.grammar] };
  const hud = () => document.querySelector('.stats span:nth-child(2)').textContent;
  g.save.placed = 'C2';
  g.commit();
  const before = hud();
  for (let i = 0; i < 14; i++) g.save.evidence.grammar.push({ level: 'C2', ok: false });
  g.commit();
  const after = hud();
  for (const q of g.QUESTS) if (['B1', 'B2', 'C1', 'C2'].includes(q.level) && !g.save.questsDone.includes(q.id)) g.save.questsDone.push(q.id);
  g.commit();
  const tracker = document.querySelector('.tracker').textContent;
  Object.assign(g.save, { placed: keep.placed, questsDone: keep.done });
  g.save.evidence.grammar = keep.grammar;
  g.commit();
  return { before, after, tracker, back: hud() };
});
if (!strong.before.includes('C2') || !strong.after.includes('C2')) errors.push(`the level shown dropped within a sitting: ${strong.before} → ${strong.after}`);
if (!/hết việc đúng mức/.test(strong.tracker) || !/Tháp Sương/.test(strong.tracker)) errors.push('out of work at their level, a strong player was not offered the tower: ' + strong.tracker.slice(0, 80));
if (!strong.back.includes('Pre-A1') || !/📚/.test(strong.back)) errors.push('the level chip did not come back with its word count: ' + strong.back);

await page.addScriptTag({ content: readFileSync('tests/e2e-autoplay.js', 'utf8') });
const result = await page.evaluate(() => window.__autoplay());
await page.waitForTimeout(800);
await shot('03-after-quests');
if (!result.outside.words || !result.outside.drills) errors.push('quest practice never went outdoors: ' + JSON.stringify(result.outside));

// practice on foot: a wrong thing teaches and does not advance, a wrong answer is lifted and explained, leaving keeps the step
const outing = await page.evaluate(async () => {
  const g = window.__game, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), out = [];
  const tr = () => document.querySelector('.tracker');
  const press = async (re, root = document) => { const b = [...root.querySelectorAll('button')].find((x) => !x.disabled && re.test(x.textContent)); b?.click(); await sleep(60); return !!b; };
  const quest = (id, step) => { document.querySelectorAll('.overlay .x').forEach((b) => b.click()); g.save.quest = { id, step }; void g.runQuest(g.QUESTS.find((q) => q.id === id)); };
  const enter = async () => { await sleep(100); for (let i = 0; i < 6 && document.querySelector('.overlay'); i++) await press(/^(Bắt đầu →|Mình nhớ rồi)/, document.querySelector('.overlay')); await sleep(700); };
  const q = g.QUESTS.find((x) => x.id === 'q_farm');
  for (const w of g.WORDS.filter((x) => x.zone === 'harbor' || x.zone === 'village')) if (!g.save.awakened.includes(w.id)) { g.save.awakened.push(w.id); g.world.awaken(w.id); }
  g.commit();
  g.world.teleport(...g.SPOT_POS.garden);
  quest('q_farm', 0);
  await enter();
  const first = g.activity()?.asks()?.word;
  if (!first) return ['no thing was asked for: ' + tr().textContent.slice(0, 60)];
  g.activity().touch('w_pumpkin');
  if (g.activity()?.asks()?.word !== first) out.push('a wrong thing went on to the next task');
  await press(/^Thôi/, tr());
  if (g.activity() || g.save.quest?.step !== 0) out.push('leaving the round lost the step');
  if (![...tr().querySelectorAll('button')].some((b) => /Tiếp tục/.test(b.textContent))) out.push('no way back into the step');
  quest('q_farm', q.steps.findIndex((s) => s.type === 'practice' && s.drills?.length === 1 && !s.words?.length));
  await enter();
  const asks = g.activity()?.asks();
  if (asks?.stone === undefined) return [...out, 'no answers on the ground: ' + tr().textContent.slice(0, 60)];
  const laid = g.world.answerPositions(), wrong = laid.find((a) => a.i !== asks.stone);
  window.__laid = laid.length;
  g.world.teleport(wrong.x, wrong.z);
  for (let i = 0; i < 30 && g.world.answerPositions().length === laid.length; i++) await sleep(100);
  if (g.world.answerPositions().length !== laid.length - 1 || !tr().querySelector('.why')) out.push('a wrong answer was not lifted and explained');
  return out;
});
for (const e of outing) errors.push('outing: ' + e);
// words with nothing on the island to stand for them go back into their sentence, taking turns with grammar
const gaps = await page.evaluate(async () => {
  const g = window.__game, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  g.activity() && [...document.querySelectorAll('.tracker button')].find((b) => /^Thôi/.test(b.textContent)).click();
  const keep = structuredClone(g.save.cards), q = g.QUESTS.find((x) => x.id === 'q_side_stones'), step = q.steps.findIndex((s) => s.type === 'practice');
  for (const id of [...q.steps[step].words, ...q.steps[step].drills]) delete g.save.cards[id];
  g.world.teleport(...g.SPOT_POS.campfire);
  g.save.quest = { id: q.id, step };
  void g.runQuest(q);
  await sleep(150);
  for (let i = 0; i < 8 && document.querySelector('.overlay'); i++) { [...document.querySelectorAll('.overlay button')].find((b) => /^(Bắt đầu →|Mình nhớ rồi)/.test(b.textContent))?.click(); await sleep(60); }
  await sleep(300);
  const tr = document.querySelector('.tracker').textContent, word = g.WORDS.find((w) => w.id === q.steps[step].words[0]);
  const out = { clue: tr.includes(word.vi), gap: tr.includes('_____'), stones: g.world.answerPositions().length, tr: tr.slice(0, 120) };
  [...document.querySelectorAll('.tracker button')].find((b) => /^Thôi/.test(b.textContent))?.click();
  g.save.cards = keep; // as they were: later checks count on them
  g.save.quest = null;
  g.commit();
  g.world.teleport(...g.SPOT_POS.garden);
  g.save.quest = { id: 'q_farm', step: g.QUESTS.find((x) => x.id === 'q_farm').steps.findIndex((s) => s.type === 'practice' && s.drills?.length === 1 && !s.words?.length) };
  void g.runQuest(g.QUESTS.find((x) => x.id === 'q_farm'));
  await sleep(150);
  for (let i = 0; i < 6 && document.querySelector('.overlay'); i++) { [...document.querySelectorAll('.overlay button')].find((b) => /^(Bắt đầu →|Mình nhớ rồi)/.test(b.textContent))?.click(); await sleep(60); }
  await sleep(500);
  return out;
});
if (!gaps.clue || !gaps.gap || gaps.stones !== 3) errors.push('no abstract word on the ground: ' + JSON.stringify(gaps));
await shot('17-answers');
const left = await page.evaluate(() => window.__game.world.answerPositions().length);
await page.locator('.tracker').getByRole('button', { name: /Bảng/ }).click();
await page.waitForTimeout(300);
if (!(await page.locator('.overlay .challenge').count()) || !left || (await page.evaluate(() => window.__game.world.answerPositions().length))) errors.push('the panel did not take over from the ground');
await page.evaluate(() => { document.querySelectorAll('.overlay .x').forEach((b) => b.click()); window.__game.save.quest = null; window.__game.commit(); });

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

// a café shift, reading the orders the way a player would with "show text" on
const jobErrors = [];
const close = () => page.evaluate(() => document.querySelectorAll('.overlay .x').forEach((b) => b.click()));
await close();

// a broken sign on the island: a wrong answer leaves it broken, the right one mends it for good
const post = await page.evaluate(() => { const g = window.__game; const p = g.world.signPositions().find((s) => s.zone === 'harbor'); g.world.teleport(p.x + 1, p.z + 1); return p; });
if ((await page.evaluate(() => window.__game.world.signPositions().length)) !== 48) jobErrors.push('not every sign stands on the island');
// nothing else that can be touched stands within a sign's reach
const crowded = await page.evaluate(() => {
  const g = window.__game, near = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  return g.world.signPositions().flatMap((s) => [...g.world.pagePositions(), ...g.world.wordPositions(), ...g.world.npcPositions()].filter((o) => near(s, o) < 3).map((o) => `${s.id}~${o.id}`));
});
const beside = await page.evaluate(() => { const g = window.__game; return g.world.npcs.flatMap((n) => g.world.wordPositions().filter((w) => w.reach < 3 && Math.hypot(w.x - n.home[0], w.z - n.home[1]) < 5).map((w) => `${w.id}~${n.npc.id}`)); });
if (beside.length) jobErrors.push('things standing in the way of talking to someone: ' + beside.join(' '));
if (crowded.length) jobErrors.push('signs too close to other things: ' + crowded.join(' '));
await page.waitForTimeout(500);
await shot('15-sign-broken');
const fix = async (right) => {
  await page.getByRole('button', { name: /Sửa biển này/ }).click();
  const answer = await page.evaluate((id) => { const s = window.__game.POSTS.find((p) => p.sign.id === id).sign; return s.options[s.answer]; }, post.id);
  const options = page.locator('.overlay .sign-fix');
  for (let i = 0; i < 3; i++) if (((await options.nth(i).innerText()) === answer) === right) { await options.nth(i).click(); break; }
  await page.getByRole('button', { name: 'Xong' }).click();
  await page.waitForTimeout(300);
};
await fix(false);
if (await page.evaluate(() => window.__game.save.signs.length)) jobErrors.push('a wrong answer mended the sign');
await fix(true);
if (!(await page.evaluate((id) => window.__game.save.signs.includes(id) && window.__game.world.signPositions().find((s) => s.id === id).fixed, post.id))) jobErrors.push('the sign was not mended');
await page.waitForTimeout(400);
await shot('16-sign-mended');
if (await page.getByRole('button', { name: /Sửa biển này/ }).count()) jobErrors.push('a mended sign still asks to be mended');

// standing about with nothing near: Momo asks for a story, once a day
await page.evaluate(() => {
  const g = window.__game;
  for (let x = -8; x <= 8; x += 2) for (let z = 44; z <= 70; z += 2) { g.world.teleport(x, z); if (!g.world.near()) return; }
});
await page.getByRole('button', { name: /Momo muốn nghe/ }).click({ timeout: 9000 }).catch(async () => jobErrors.push('Momo never asked for a story: ' + await page.evaluate(() => { const g = window.__game; return JSON.stringify({ near: g.world.near(), activity: !!g.activity(), busy: g.busy(), frozen: g.world.frozen, tried: g.save.games.tried, tracker: document.querySelector('.tracker').textContent.slice(0, 60) }); })));
if (!(await page.locator('.overlay').innerText().catch(() => '')).length) jobErrors.push('Momo\'s story did not open');
await close();
await page.waitForTimeout(4600);
if (await page.getByRole('button', { name: /Momo muốn nghe/ }).count()) jobErrors.push('Momo asked twice in a day');
await page.getByRole('button', { name: 'Việc làm' }).click();
await page.getByRole('button', { name: /Phục vụ ở quán/ }).click();
for (let order = 0; order < 4; order++) {
  await page.getByRole('button', { name: 'Hiện chữ' }).click();
  const icons = await page.evaluate(() => {
    const g = window.__game;
    let text = document.querySelector('.overlay .line .en').textContent.toLowerCase();
    text = text.split('actually')[0];
    const n = { one: 1, two: 2, three: 3, four: 4 };
    return [...text.matchAll(/(one|two|three|four) ([a-z]+)/g)].map(([, q, word]) => {
      const w = g.WORDS.find((x) => x.icon && [x.en, x.en + "s", x.en + "es"].includes(word));
      return { icon: w.icon, qty: n[q] };
    });
  });
  for (const { icon, qty } of icons) for (let k = 0; k < qty; k++) await page.locator(`.overlay .dish[aria-label="Món ${icon}"]`).click();
  await page.getByRole('button', { name: 'Đưa món' }).click();
}
await page.getByRole('button', { name: /Hoàn thành/ }).click();
await page.waitForTimeout(300);
// prices after the shift: tap coins until the right one is taken
for (let i = 0; i < 15 && (await page.locator('.overlay .price:not(:disabled)').count()); i++) await page.locator('.overlay .price:not(:disabled)').first().click();
const shifts = await page.evaluate(() => window.__game.save.shifts);
if (shifts !== 1) jobErrors.push('cafe shift not paid: ' + shifts);

// deliveries: walk to each address
await page.evaluate(() => window.__game.startErrands([{ spot: 'well', say: { en: 'Take the key to the well.', vi: '' } }]));
await page.evaluate(() => { const g = window.__game; g.world.teleport(...g.SPOT_POS.well); });
await page.waitForTimeout(600);
if ((await page.evaluate(() => window.__game.save.shifts)) !== 2) jobErrors.push('delivery not paid');

// the great wisp of the harbor, played with random answers: the panel must always finish
await page.evaluate(() => void window.__game.bossFight('harbor'));
for (let i = 0; i < 300 && (await page.locator('.overlay').count()); i++) {
  await page.evaluate(() => {
    const m = document.querySelector('.overlay');
    const go = [...m.querySelectorAll('button')].find((b) => !b.disabled && /^(Mình nhớ rồi|Bắt đầu →|Tiếp tục →)/.test(b.textContent));
    if (go) return go.click();
    const input = m.querySelector('input[type=text]:not(:disabled)');
    if (input) { input.value = 'x'; return [...m.querySelectorAll('button')].find((b) => b.textContent === 'Kiểm tra').click(); }
    const full = m.querySelector('.rack') && [...m.querySelectorAll('button')].find((b) => b.textContent === 'Kiểm tra' && !b.disabled);
    if (full) return full.click();
    (m.querySelector('.rack .tile:not(:disabled)') ?? m.querySelector('.option:not(:disabled)') ?? [...m.querySelectorAll('button')].find((b) => b.textContent === 'Hiện lựa chọn'))?.click();
  });
}
if (await page.locator('.overlay').count()) jobErrors.push('boss fight never ended');

// pick up the first lost page on foot and answer it
await close();
const pageId = await page.evaluate(() => {
  const g = window.__game;
  const p = g.world.pagePositions()[0];
  g.world.teleport(p.x, p.z);
  return p.id;
});
await page.waitForTimeout(500);
await page.getByRole('button', { name: /Nhặt trang sách/ }).click();
await shot('08-lost-page');
for (let i = 0; i < 3; i++) {
  const opt = page.locator('.overlay .option:not(:disabled)').first();
  if (await opt.count()) await opt.click();
}
if (!(await page.evaluate((id) => window.__game.save.pages.includes(id), pageId))) jobErrors.push('page not collected');
await close();
await page.evaluate(() => { window.__game.world.teleport(-30, 24); });
await page.waitForTimeout(1500);
await shot('09-farm-models');

// buy one thing for the yard
await close();
await page.evaluate(() => { window.__game.save.coins += 100; });
await page.getByRole('button', { name: 'Cửa hàng' }).click();
await page.locator('.overlay .item', { hasText: 'chair' }).getByRole('button', { name: /🪙/ }).click();
if (!(await page.evaluate(() => window.__game.save.yard.length === 1))) jobErrors.push('yard item not bought');
await close();
await page.evaluate(() => window.__game.world.teleport(0, 66));
await page.waitForTimeout(1200);
await shot('13-yard');

// broken signs: a round of fixes reaches the summary
await close();
await page.getByRole('button', { name: 'Việc làm' }).click();
await page.getByRole('button', { name: /Sửa biển hiệu/ }).click();
for (let i = 0; i < 6; i++) {
  await page.locator('.overlay .sign-fix').first().click();
  await page.getByRole('button', { name: 'Tiếp →' }).click();
}
if (!(await page.locator('.overlay').innerText()).includes('Sửa đúng')) jobErrors.push('sign game did not finish');

// put-it-where: come near, as the picture then turns to the landmark and the sides with it, and step into the right ring, four times
await close();
await page.getByRole('button', { name: 'Việc làm' }).click();
await page.getByRole('button', { name: /Đặt vào đâu/ }).click();
for (let i = 0; i < 4; i++) {
  await page.evaluate(() => { const w = window.__game.world, [x, z] = w.target; w.teleport(x, z + 9); });
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    const text = document.querySelector('.tracker').textContent;
    const g = window.__game, rings = g.world.rings;
    const at = ['in front of', 'behind', 'to the left of', 'to the right of'].findIndex((p) => text.includes(p));
    g.world.teleport(rings[at].position.x, rings[at].position.z);
  });
  await page.waitForTimeout(1600);
}
if (await page.evaluate(() => document.querySelector('.tracker').textContent.includes('Đặt vào đâu'))) jobErrors.push('placing did not finish');

// visitors asking the way: four answers reach the summary
await close();
await page.getByRole('button', { name: 'Việc làm' }).click();
await page.getByRole('button', { name: /Chỉ đường cho khách/ }).click();
for (let i = 0; i < 4; i++) {
  if (await page.locator('.overlay .guide-choice').count()) await page.locator('.overlay .guide-choice').first().click();
  else { await page.locator('.overlay input').fill('It is the well.'); await page.getByRole('button', { name: 'Trả lời' }).click(); }
  await page.getByRole('button', { name: 'Khách tiếp →' }).click();
}
if (!(await page.locator('.overlay').innerText()).includes('Chỉ đúng')) jobErrors.push('guiding did not finish');

// retelling without pressing the microphone: three rounds reach the thanks
await close();
await page.getByRole('button', { name: 'Việc làm' }).click();
await page.getByRole('button', { name: /Kể lại cho Momo/ }).click();
for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /Kể xong lần này/ }).click();
if (!(await page.locator('.overlay').innerText()).includes('Momo nghe đủ')) jobErrors.push('retelling did not finish');

// keyboard: a panel takes focus and Esc closes it
await close();
await page.getByRole('button', { name: 'Sổ tay' }).focus();
await page.keyboard.press('Enter');
if (!(await page.evaluate(() => !!document.activeElement?.closest('.overlay')))) jobErrors.push('panel did not take focus');
await page.keyboard.press('Escape');
if (await page.locator('.overlay').count()) jobErrors.push('Escape did not close the panel');

// large text: the switch takes effect at once
await close();
await page.getByRole('button', { name: 'Cài đặt' }).click();
await page.getByLabel('Chữ to').check();
if (!(await page.evaluate(() => document.body.classList.contains('big-text')))) jobErrors.push('big text not applied');
await page.getByLabel('Chữ to').uncheck();

// tapping beyond the fountain walks round it instead of stopping against it
await close();
const round = await page.evaluate(async () => {
  const g = window.__game, [fx, fz] = g.SPOT_POS.fountain;
  g.world.teleport(fx, fz + 6);
  await new Promise((r) => setTimeout(r, 300));
  g.world.goal = { x: fx, z: fz - 6, stuck: 0 };
  for (let i = 0; i < 60 && g.world.goal; i++) await new Promise((r) => setTimeout(r, 500));
  return Math.hypot(g.world.pos.x - fx, g.world.pos.z - (fz - 6));
});
if (round > 2) jobErrors.push('did not get round the fountain: ' + round.toFixed(1));

// after the story: today's sentence of Wren's letter clears once
await close();
await page.evaluate(() => { const g = window.__game; if (!g.save.questsDone.includes('q_last_letter')) g.save.questsDone.push('q_last_letter'); });
await page.getByRole('button', { name: 'Hôm nay' }).click();
for (let i = 0; i < 4 && (await page.locator('.overlay .letter-gap:not(:disabled)').count()); i++) await page.locator('.overlay .letter-gap:not(:disabled)').first().click();
if ((await page.evaluate(() => window.__game.save.afterLetter)) !== 1) jobErrors.push('second letter did not open');

// a tap on the ground walks there
await close();
await page.evaluate(() => window.__game.world.teleport(0, 66));
await page.waitForTimeout(1200);
const before = await page.evaluate(() => [window.__game.world.pos.x, window.__game.world.pos.z]);
await page.mouse.click(640, 560); // low on screen: ground even while the camera is tilted up
await page.waitForTimeout(900);
const after = await page.evaluate(() => [window.__game.world.pos.x, window.__game.world.pos.z]);
if (Math.hypot(after[0] - before[0], after[1] - before[1]) < 1) jobErrors.push('tap to walk did not move');

// echo hunt: one wrong pick, then every target
await close();
await page.getByRole('button', { name: 'Việc làm' }).click();
await page.getByRole('button', { name: /Săn tiếng vọng/ }).click();
for (let i = 0; i < 12; i++) {
  const found = await page.evaluate((wrong) => {
    const g = window.__game;
    const h = g.hunt();
    if (!h) return false;
    const id = wrong ? g.world.wordPositions().find((w) => w.awake && w.id !== h.queue[0]).id : h.queue[0];
    const w = g.world.wordPositions().find((p) => p.id === id);
    g.world.teleport(w.x, w.z);
    return true;
  }, i === 0);
  if (!found) break;
  await page.waitForTimeout(400);
  const choose = page.getByRole('button', { name: /Chọn vật này/ });
  if (await choose.count()) await choose.click();
}
if (await page.evaluate(() => !!window.__game.hunt())) jobErrors.push('hunt did not finish');

// a wisp met on foot: it hides three names nearby instead of opening a panel, and finding them sends it away
await close();
const wispsBefore = await page.evaluate(() => { const g = window.__game; g.world.teleport(0, 58); void g.encounter('harbor'); return g.save.daily.wisps; });
await page.waitForTimeout(300);
if (await page.locator('.overlay').count()) jobErrors.push('the first wisp opened a panel');
if (!(await page.evaluate(() => window.__game.hunt()?.total === 3 && document.querySelector('.tracker').textContent.includes('giấu tên')))) jobErrors.push('the wisp did not hide three names: ' + (await page.locator('.tracker').innerText()).slice(0, 60));
for (let i = 0; i < 5; i++) {
  const going = await page.evaluate(() => { const g = window.__game, h = g.hunt(); if (!h) return false; const w = g.world.wordPositions().find((p) => p.id === h.queue[0]); g.world.teleport(w.x, w.z); return true; });
  if (!going) break;
  await page.waitForTimeout(400);
  await page.getByRole('button', { name: /Chọn vật này/ }).click();
}
if (await page.evaluate((n) => !!window.__game.hunt() || window.__game.save.daily.wisps !== n + 1, wispsBefore)) jobErrors.push('finding the three names did not send the wisp away');
// the next wisp asks its questions in a panel, as before
await page.evaluate(() => void window.__game.encounter('harbor'));
await page.waitForTimeout(300);
if (!(await page.locator('.overlay').count())) jobErrors.push('the second wisp did not open its panel');
await close();
await page.waitForTimeout(300);

for (const name of ['Việc làm', 'Sổ tay', 'Bản đồ', 'Vườn', 'Tai thính', 'Hôm nay', 'Cửa hàng', 'Cài đặt']) {
  await page.getByRole('button', { name }).click();
  await page.waitForTimeout(300);
  await shot(`05-${name}`);
  await page.locator('.overlay .x').last().click();
}

await page.setViewportSize({ width: 390, height: 844 });
// pretend the last visit was long ago so the welcome panel shows
await page.evaluate(() => { window.__game.save.streak.last = '2020-01-01'; window.__game.save.pos = [0, 58]; });
await page.reload();
await page.getByRole('button', { name: /Chơi tiếp/ }).click();
await page.waitForTimeout(1500);
await shot('06-phone');
if (await page.getByRole('button', { name: 'Để sau' }).count()) await page.getByRole('button', { name: 'Để sau' }).click();
else errors.push('no welcome back panel');
await page.getByRole('button', { name: 'Sổ tay' }).click();
await page.waitForTimeout(300);
await shot('07-phone-notebook');
await page.locator('.overlay .x').click();
await page.getByRole('button', { name: 'Thêm' }).click();
if (!(await page.getByRole('button', { name: 'Cài đặt' }).isVisible())) errors.push('phone menu did not unfold');
await shot('10-phone-menu');
await page.getByRole('button', { name: 'Hôm nay' }).click();
if (!(await page.getByText(/Lá thư ký tên|Thư Wren/).isVisible())) errors.push('no letter');
await shot('12-letter');
await page.locator('.overlay .x').click();
await page.getByRole('button', { name: 'Thêm' }).click();
await page.setViewportSize({ width: 844, height: 390 });
await page.waitForTimeout(500);
await shot('11-landscape');

// importing a save must survive the reload that follows it
await close();
await page.getByRole('button', { name: 'Cài đặt' }).click();
let askedFirst = '';
page.once('dialog', (d) => { askedFirst = d.message(); void d.accept(); });
const exported = await page.evaluate(() => JSON.stringify({ ...window.__game.save, name: 'Imported', coins: 777 }));
await Promise.all([page.waitForEvent('load'), page.locator('.overlay input[type=file]').setInputFiles({ name: 'save.json', mimeType: 'application/json', buffer: Buffer.from(exported) })]);
await page.waitForFunction(() => window.__game);
const imported = await page.evaluate(() => JSON.parse(localStorage.getItem('echo-isle-save')));
if (!/777/.test(askedFirst)) jobErrors.push('an import replaced the save without showing what is in it: ' + askedFirst);
if (imported.name !== 'Imported' || imported.coins !== 777) jobErrors.push('import was overwritten: ' + imported.name);
await browser.close();
console.log(JSON.stringify({ ...result, perf, jobErrors, pageErrors: errors.slice(0, 10) }, null, 2));
if (result.done !== result.total || errors.length || result.errors.length || jobErrors.length) process.exit(1);
