// Plays every game in the game corner on a small phone: `npm run e2e:games` (needs a dev server; E2E_URL to point elsewhere).
// For each game: it can be finished, pays once, records no answer twice when reopened, throws nothing and never overflows sideways.
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';

const url = process.env.E2E_URL ?? 'http://localhost:5173/';
mkdirSync('test-results', { recursive: true });
// a hung run must end by itself: killing it from outside can leave the browser behind on Windows
setTimeout(() => { console.log('  FAIL gave up: the run took too long'); process.exit(1); }, (process.env.ONLY ? 1.5 * process.env.ONLY.split(',').length : 12) * 60_000).unref();
const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', args: ['--mute-audio', '--use-gl=angle', ...(process.env.E2E_GPU ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])] });
const failures = [];
let checks = 0;
/** how big each game is when this script plays it: answers recorded, presses, seconds (docs/PLAYTEST_SIMULATED.md) */
const sizes = [];

async function run(level) {
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  // Tests must be silent, speech included. The stub still offers an English voice so the listening games open.
  await context.addInitScript(() => {
    window.__said = [];
    window.__clicks = 0;
    addEventListener('click', () => window.__clicks++, true);
    speechSynthesis.speak = (u) => window.__said.push(u.text);
    speechSynthesis.cancel = () => {};
    speechSynthesis.getVoices = () => [{ lang: 'en-US', localService: true, name: 'stub', voiceURI: 'stub', default: true }];
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { constructor(t) { this.text = t; } } });
    for (const k of ['AudioContext', 'webkitAudioContext', 'SpeechRecognition', 'webkitSpeechRecognition']) Object.defineProperty(window, k, { value: undefined, configurable: true });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  let game = 'start';
  const check = (ok, what) => { checks++; if (!ok) { failures.push(`[${level}] ${game}: ${what}`); console.log(`  FAIL ${game}: ${what}`); } };
  const wait = (ms = 150) => page.waitForTimeout(ms);
  const overlay = () => page.locator('.overlay').last();
  const button = (name) => overlay().getByRole('button', { name });
  const closeAll = async () => { await page.evaluate(() => document.querySelectorAll('.overlay .x').forEach((b) => b.click())); await wait(); };
  const reviews = () => page.evaluate(() => window.__game.save.daily.reviews);
  const state = () => page.evaluate(() => { const s = window.__game.save; return { coins: s.coins, done: s.games.done, stamps: s.games.stamps }; });
  const pays = () => page.evaluate(() => window.__pays.splice(0));
  const fits = async (where) => {
    const wide = await page.evaluate(() => {
      const out = [...document.querySelectorAll('.overlay .modal, .overlay .modal-body, .overlay button, .overlay input, .tracker, .tracker button')]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1 || (e.matches('.modal-body') && e.scrollWidth > e.clientWidth + 1)); });
      return out.map((e) => `${e.tagName}.${e.className} "${e.textContent.slice(0, 30)}"`).concat(document.documentElement.scrollWidth > innerWidth ? ['page'] : []);
    });
    check(!wide.length, `${where}: wider than the screen: ${wide.slice(0, 3).join('; ')}`);
  };
  const openBoard = async () => {
    await closeAll();
    const menu = page.getByRole('button', { name: 'Trò chơi', exact: true });
    if (!(await menu.isVisible())) await page.getByRole('button', { name: /Thêm/ }).click();
    await menu.click();
    const more = page.getByRole('button', { name: /Xem tất cả/ });
    if (await more.count()) await more.click();
  };
  const entry = (name) => page.locator('.overlay button.option').filter({ has: page.locator('span', { hasText: name }) });
  const shown = new Set();
  const start = async (name) => { await openBoard(); await fits('board'); await entry(name).click(); await wait();
    // the whole rules come up before the first go, later only the goal; a round left half done is simply gone on with
    const rules = page.locator('.overlay.howto'), first = !shown.has(name);
    if (await rules.count()) {
      check((await rules.locator('ol').count()) === (first ? 1 : 0) && (await rules.locator('.demo').count()) === (first ? 1 : 0), 'the whole rules should come up the first time and only then');
      await fits('rules');
      check(await at(() => { const b = document.querySelector('.howto-go .primary').getBoundingClientRect(); return b.bottom <= innerHeight + 1; }), 'the start button is out of sight');
      if (first) await page.screenshot({ path: `test-results/rules-${level}-${game}.png` });
      await rules.getByRole('button', { name: /Bắt đầu/ }).click();
      await wait();
    } else check(!first || ['Tháp Sương', 'Đua thuyền'].some((n) => name.includes(n)), 'opened without its rules');
    const skip = overlay().getByRole('button', { name: 'Bỏ qua lượt mẫu' });
    if (await skip.count()) { check(first, 'the practice round came twice'); await fits('practice round'); await page.screenshot({ path: `test-results/trial-${level}-${game}.png` }); await skip.click(); await wait(); }
    shown.add(name);
  };
  /** what the game says a right answer would be now (development build only) */
  const told = () => at(() => JSON.parse(document.querySelector('[data-tell]')?.dataset.tell ?? 'null'));
  /** the game is over: one reward, marked done, and no way to play it for pay again */
  const finished = async (id, name) => {
    await wait(400);
    await fits('result');
    const paid = await pays();
    const s = await state();
    check(s.done.filter((d) => d === id).length === 1, `not marked done once: ${s.done}`);
    check(s.stamps === 1, `stamps = ${s.stamps}`);
    // again at once, for practice: another round, and nothing paid for it
    await page.screenshot({ path: `test-results/end-${level}-${game}.png` });
    await button(/Chơi lại/).click();
    await wait(400);
    check((await overlay().locator('.ending').count()) === 0 && (await at((id) => window.__game.save.games.rounds[`turn:${id}`]?.join(), id)) === '1,open', 'playing again did not start a second round');
    await fits('second round');
    check((await state()).done.length === s.done.length && !(await pays()).length, 'the second round paid or counted');
    await closeAll();
    const quit = page.locator('.tracker').getByRole('button', { name: 'Thôi' });
    if (await quit.count()) await quit.click();
    await openBoard();
    check((await entry(name).innerText()).includes('Chơi lại'), 'cannot be played again after finishing');
    // the third game of the day brings the bonus with it
    const amount = (await at((id) => window.__t.payFor(id, true), id)) + (s.done.length === 3 ? 25 : 0);
    check(paid.length === 1 && paid[0] === amount, `expected one reward of ${amount}, saw [${paid}]`);
    check((await state()).coins === s.coins && !(await pays()).length, 'reopening the board paid again');
    await closeAll();
  };
  const at = (fn, arg) => page.evaluate(fn, arg);
  const interact = async () => { await wait(400); await page.locator('button.interact').click(); await wait(300); };
  const meet = async (id) => {
    await closeAll();
    await at((id) => { const g = window.__game; const n = g.world.npcs.find((o) => o.npc.id === id); g.world.teleport(n.x, n.z + 1.5); }, id);
    await interact();
  };
  const goSpot = async (spot) => { await closeAll(); await at((s) => window.__game.world.teleport(...window.__game.SPOT_POS[s]), spot); await wait(600); };
  const touchThing = async (wordId) => {
    await closeAll();
    // stand on the side away from any neighbour, so the button offers the object
    await at((id) => {
      const g = window.__game;
      const w = g.world.wordPositions().find((o) => o.id === id);
      const n = [...g.world.npcs].sort((a, b) => Math.hypot(a.x - w.x, a.z - w.z) - Math.hypot(b.x - w.x, b.z - w.z))[0];
      const d = Math.hypot(w.x - n.x, w.z - n.z) || 1;
      g.world.teleport(w.x + ((w.x - n.x) / d) * 1.8, w.z + ((w.z - n.z) / d) * 1.8);
    }, wordId);
    await interact();
  };
  const chips = async (words, root = '.chips') => {
    for (const w of words) await overlay().locator(`${root} button:not([disabled])`).filter({ hasText: new RegExp(`^${w.replace(/[.!?]+$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[.!?]*$`, 'i') }).first().click();
  };

  await page.goto(url, { timeout: 120000 }); // the first load is slow while the machine is busy
  await page.getByRole('button', { name: /Bắt đầu/ }).click();
  await page.getByRole('button', { name: /mới bắt đầu/ }).click();
  await wait(1200);
  // every zone open and every word awake, so every game can be played
  await at((level) => {
    const g = window.__game;
    g.world.onWisp = () => {};
    g.save.placed = level;
    // the race and the tower keep quiet until the first quests are behind the player
    g.save.questsDone = ['q_arrival', 'q_colours', 'q_fish_stall'];
    g.save.guided = true;
    for (const w of g.WORDS) if (w.zone && !g.save.awakened.includes(w.id)) { g.save.awakened.push(w.id); g.world.awaken(w.id); }
    g.commit();
    window.__pays = [];
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
      // the reward shows either as a toast or as a line on the closing panel
      const said = n.matches?.('p, .toast') ? n : n.querySelector?.('.ending p:not(.prompt):not(.ending-tip)'), hit = said?.textContent.match(/^🎲 \+(\d+)/);
      // a panel put up and filled in one go is reported twice: once as itself, once for what is in it
      if (hit && !said.dataset.paid) { said.dataset.paid = '1'; window.__pays.push(+hit[1]); }
    }))).observe(document.body, { childList: true, subtree: true });
  }, level);
  await closeAll();
  // the day, level and content the games are built from, read the way the game reads them
  await at(async () => {
    const [daily, util, market, mystery, ui, guest, content, prof] = await Promise.all(['game/daily', 'core/util', 'game/market', 'game/mystery', 'ui/mystery', 'game/guest', 'content/daily', 'learning/proficiency'].map((p) => import(`/src/${p}.ts`)));
    const s = window.__game.save;
    window.__t = { ...daily, ...util, ...market, ...mystery, ...ui, ...guest, ...content, ...prof, lv: () => window.__game.level(), day: () => util.dayKey() };
  });

  const play = async (id, name, body) => {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(id)) return;
    game = id;
    console.log(`[${level}] ${id}`);
    const from = await at(() => { window.__clicks = 0; return window.__game.save.daily.reviews; }), began = Date.now();
    try {
      await body();
      sizes.push({ level, id, name, answers: (await reviews()) - from, presses: await at(() => window.__clicks), seconds: Math.round((Date.now() - began) / 1000) });
    } catch (e) {
      check(false, `could not be played through: ${e.message.split('\n').slice(0, 4).join(' | ')}`);
      await page.screenshot({ path: `test-results/games-${level}-${id}.png` });
      await closeAll();
      await page.locator('.tracker').getByRole('button', { name: 'Thôi' }).click({ timeout: 1000 }).catch(() => {});
      await pays();
    }
  };

  await play('secret', 'Chữ bí mật', async () => {
    const guess = async (w) => { await overlay().locator('input').fill(w); await overlay().locator('input').press('Enter'); await wait(); };
    await start('Chữ bí mật');
    const answer = await told();
    await guess('z'.repeat(answer.length));
    check((await overlay().innerText()).includes('Chưa mất lượt'), 'letters that make no word cost a guess');
    const other = await at((a) => window.__game.WORDS.find((w) => /^[a-z]+$/.test(w.en) && w.en.length === a.length && w.en !== a).en, answer);
    await guess(other);
    await fits('playing');
    await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
    await start('Chữ bí mật');
    check((await overlay().innerText()).includes('Còn 5 lượt'), 'reopening gave the spent guess back');
    const before = await reviews();
    for (const l of answer) await overlay().locator('.letter', { hasText: new RegExp(`^${l}$`) }).click();
    await button('Gửi').click();
    check((await reviews()) === before + 1, 'solving did not record one answer');
    await finished('secret', 'Chữ bí mật');
  });

  await play('pairs', 'Lật cặp', async () => {
    await start('Lật cặp');
    await fits('cards face up');
    await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
    await button('Úp thẻ lại').click();
    const ids = await overlay().locator('.card').evaluateAll((all) => all.map((b) => b.dataset.pair));
    // one wrong pair first: it stays open until the next touch
    const other = ids.findIndex((id) => id !== ids[0]);
    for (const i of [0, other]) await overlay().locator('.card').nth(i).click();
    check(await overlay().getByText('Chưa phải một cặp').count() === 1, 'a wrong pair was not explained');
    await fits('playing');
    for (const id of new Set(ids)) for (const i of ids.flatMap((x, k) => (x === id ? [k] : []))) await overlay().locator('.card').nth(i).click();
    await finished('pairs', 'Lật cặp');
  });

  await play('order', 'Ghép câu', async () => {
    const lay = async (words) => { for (const w of words) await overlay().locator('.chips button:not([disabled])').filter({ hasText: new RegExp(`^${w.replace(/[.!?]+$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[.!?]*$`, 'i') }).first().click(); };
    const answer = async (slip = false) => {
      const words = (await told()).trim().split(/\s+/), laid = await overlay().locator('.built button').count();
      if (slip) {
        await lay([...words.slice(laid, -2), words.at(-1), words.at(-2)]);
        await button('Kiểm tra').click();
        const kept = await overlay().locator('.built button').count();
        if (!(await button(/^Tiếp →/).count())) { check(kept >= words.length - 2, `only ${kept} of ${words.length} right pieces were kept`); await fits('slipped'); await lay(words.slice(-2)); await button('Kiểm tra').click(); }
      } else { await lay(words.slice(laid)); await button('Kiểm tra').click(); }
      await fits('answered');
      check(await overlay().getByText('Đúng là').count() === 0, 'the right sentence was marked wrong');
      await button(/^Tiếp →/).click();
    };
    await start('Ghép câu');
    await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
    await answer();
    await start('Ghép câu');
    check((await overlay().innerText()).includes('Câu 2/5'), 'reopening went back to the first sentence');
    await answer(true);
    for (let q = 2; q < 5; q++) await answer();
    await finished('order', 'Ghép câu');
  });

  await play('dictation', 'Nghe rồi gõ', async () => {
    const answer = async () => {
      const said = await told(), box = overlay().locator('input');
      if (await box.count()) { await box.fill(said); await box.press('Enter'); } else await overlay().getByRole('button', { name: said, exact: true }).click();
      await wait();
      await fits('answered');
      await button(/^Tiếp →/).click();
      await wait();
    };
    await start('Nghe rồi gõ');
    await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
    if (await overlay().locator('input').count()) {
      await overlay().locator('input').fill('zz');
      await overlay().locator('input').press('Enter');
      check(!(await button(/^Tiếp →/).count()), 'no second go after a slip');
      await fits('slipped');
    }
    await answer();
    await start('Nghe rồi gõ');
    check((await overlay().innerText()).includes('Câu 2/5'), 'reopening went back to the first sentence');
    for (let q = 1; q < 5; q++) await answer();
    await finished('dictation', 'Nghe rồi gõ');
  });

  await play('groups', 'Bốn giỏ', async () => {
    await start('Bốn giỏ');
    const all = await told();
    const pick = async (words) => {
      const clear = button('Bỏ chọn');
      if (await clear.count()) await clear.click();
      for (const w of words) await overlay().locator('.card').filter({ has: page.locator(`xpath=./span[normalize-space(.)="${w}"]`) }).click();
      await button('Kiểm tra').click();
    };
    await fits('playing');
    await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
    const before = await reviews();
    // two baskets filled wrongly: up to A2 the names of the baskets are then given, above that they are not
    for (let k = 0; k < 2; k++) { await pick([...all[0].slice(0, 3), all[1][k]]); check(await overlay().getByText('3 từ cùng nhóm').count() === 1, 'three of four were not acknowledged'); }
    // the very same four again is not another miss
    await button('Kiểm tra').click();
    check(await overlay().getByText('vừa thử rồi').count() === 1, 'the same four words were counted twice');
    await pick([...all[0].slice(0, 3), all[1][2]]);
    await fits('three of four');
    check((await overlay().getByText('Các giỏ còn lại').count()) === (level === 'PreA1' ? 1 : 0), 'the names of the baskets were given to the wrong players');
    for (const g of all) await pick(g);
    // a basket filled right is four words understood: each word on the island's list is recorded once
    const sorted = (await reviews()) - before;
    check(sorted > 0 && sorted <= 16, `baskets recorded ${sorted} answers for 16 words`);
    await finished('groups', 'Bốn giỏ');
  });

  await play('market', 'Chợ phiên', async () => {
    const findAndPrice = async (slip = false) => {
      const s = await told();
      await overlay().locator(`.card[aria-label="${s.icon}"]`).click();
      await button(/^How much (is it|are they)\?/).click();
      await fits('price');
      if (slip) {
        await overlay().locator('button.big').filter({ hasNotText: new RegExp(`^${s.ask}$`) }).first().click();
        check(await overlay().locator('.number-row').count() === 2, 'the two numbers were not set side by side');
        await fits('two numbers');
        await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
      }
      await overlay().locator('button.big').filter({ hasText: new RegExp(`^${s.ask}$`) }).click();
      await wait();
      return s;
    };
    await start('Chợ phiên');
    await findAndPrice(true);
    const once = await reviews();
    await start('Chợ phiên');
    for (let i = 0; i < 6 && !(await overlay().locator('.ending').count()); i++) {
      const s = await findAndPrice();
      if (!i) check((await reviews()) === once, 'the same stall counted twice after reopening');
      await fits('haggling');
      // the middle offer is always one the seller takes
      await overlay().locator('button.option').filter({ hasText: new RegExp(`(^|[^a-z-])${s.offer}([^a-z-]|$)`, 'i') }).click();
      await button(/^I will take (it|them)/).click();
      await wait();
    }
    check((await overlay().innerText()).includes('Mua đủ cả'), 'paying the fair price did not buy everything');
    await finished('market', 'Chợ phiên');
  });

  await play('radio', 'Đài Tiếng Vọng', async () => {
    const tracker = () => page.locator('.tracker').innerText();
    /** do the next thing the bulletin asks; returns its kind, or null when it is over */
    const step = async () => {
      const task = await at(async () => {
        const n = +(document.querySelector('.tracker').innerText.match(/\((\d+)\/\d+\)/)?.[1] ?? 0);
        if (!n) return null;
        const { bulletinToday } = await import('/src/ui/radio.ts');
        const g = window.__game;
        const task = bulletinToday({ words: g.WORDS, save: g.save, npcs: g.world.npcs.map((o) => o.npc) }, window.__t.day()).tasks[n - 1];
        return { kind: task.kind, id: task.npc ?? task.wordId ?? task.spot };
      });
      if (!task) return null;
      const before = await tracker();
      if (task.kind === 'talk') await meet(task.id);
      else if (task.kind === 'go') await goSpot(task.id);
      else await touchThing(task.id);
      await wait(300);
      check(before !== (await tracker()) || (await overlay().count()) > 0, `the ${task.kind} task did not count`);
      return task.kind;
    };
    const restart = async () => {
      await closeAll();
      await page.locator('.tracker').getByRole('button', { name: 'Thôi' }).click();
      await start('Đài Tiếng Vọng');
    };
    await start('Đài Tiếng Vọng');
    await fits('tracker');
    await page.locator('.tracker').getByRole('button', { name: /Chữ/ }).click();
    await fits('bulletin');
    await closeAll();
    let kind = await step();
    while (kind && kind !== 'touch') kind = await step();
    // when the thing to find was the last task the bulletin is over, and there is nothing to restart
    if (kind === 'touch' && (await page.locator('.tracker').getByRole('button', { name: 'Thôi' }).count())) {
      const once = await reviews(), where = (await tracker()).match(/\(\d+\/\d+\)/)[0];
      await restart();
      check((await tracker()).includes(where), `left at ${where}, the bulletin did not go on from there`);
      check((await reviews()) === once, `quitting and restarting counted something (${once} → ${await reviews()})`);
      while (await step());
    }
    await finished('radio', 'Đài Tiếng Vọng');
  });

  await play('mystery', 'Vụ mất đồ', async () => {
    const kase = await at(() => {
      const t = window.__t, g = window.__game;
      const ids = g.world.npcs.map((o) => o.npc);
      const k = t.makeCase(t.day(), t.levelIndex(t.lv()), t.neighbours({ save: g.save, npcs: ids }));
      const name = (id) => ids.find((n) => n.id === id).name;
      return { lv: t.levelIndex(t.lv()), suspects: k.suspects.map((s) => s.id), witnesses: [...new Set(k.clues.map((x) => x.from))].filter((id) => id !== 'n_pip'), culprit: name(k.culprit), question: t.questionFor('place', t.levelIndex(t.lv())) };
    });
    await start('Vụ mất đồ');
    await meet('n_pip');
    await fits('report');
    check(await overlay().locator('.chips').getByRole('button', { name: kase.culprit }).isDisabled(), 'could accuse before questioning anyone');
    const before = await reviews();
    for (const id of kase.suspects.slice(0, 2)) {
      await meet(id);
      await overlay().locator('.chips').first().locator('button').first().click();
      // a question put together once is asked at a tap from then on
      if (await overlay().locator('.pieces').count()) await chips(kase.question.split(' '), '.modal-body > div:last-child .chips');
      await wait();
      await fits('questioning');
    }
    // left half-way, the notes are still there
    { const book = () => page.locator('.tracker').getByRole('button', { name: /Sổ vụ án/ }).innerText(), had = (await closeAll(), await book());
      await page.locator('.tracker').getByRole('button', { name: 'Thôi' }).click();
      await start('Vụ mất đồ');
      await closeAll();
      check((await book()) === had, `leaving the case lost its notes: ${had} → ${await book()}`); }
    if (kase.witnesses.length) {
      await meet('n_pip');
      check(await overlay().locator('.chips').getByRole('button', { name: kase.culprit }).isDisabled(), 'could accuse before hearing every witness');
      for (const id of kase.witnesses) await meet(id);
    }
    await meet('n_pip');
    await overlay().locator('.chips').getByRole('button', { name: kase.culprit }).click();
    // the accusation is recorded once (a hit only as a helped answer), and so is each question built from pieces
    check((await reviews()) > before, 'the case recorded nothing');
    await finished('mystery', 'Vụ mất đồ');
  });

  await play('guest', 'Khách chuyến phà', async () => {
    const visit = await at(() => {
      const t = window.__t, g = window.__game;
      const v = t.makeVisit(t.day(), Object.keys(g.SPOT_POS));
      const lv = t.levelIndex(t.lv());
      return ['food', 'place', 'activity'].map((kind) => { const o = v.choices[kind].find((x) => t.fits(x, v.wants[kind])); return { name: o.name, spot: o.spot, sentence: t.suggestion(o, lv) }; });
    });
    const suggest = async (o) => {
      await overlay().locator('button.option.quest').filter({ has: page.locator('span', { hasText: o.name }) }).click();
      await wait();
      await fits('sentence');
      // a beginner finds the first word of the first sentence laid down already
      await chips(o.sentence.split(/\s+/).slice(await overlay().locator('.say .built button').count()), '.say .chips');
      await wait();
    };
    const open = async () => {
      await start('Khách chuyến phà');
      await meet('n_marlo');
      await fits('asking');
      await page.screenshot({ path: `test-results/guest-ask-${level}.png` });
      await overlay().locator('button.option:not([disabled])').first().click();
      await fits('answer');
      await button(/Gợi ý/).click();
      await fits('suggesting');
      await page.screenshot({ path: `test-results/guest-suggest-${level}.png` });
    };
    await open();
    await suggest(visit[0]);
    const once = await reviews();
    await closeAll();
    await page.locator('.tracker').getByRole('button', { name: 'Thôi' }).click();
    await open();
    check((await reviews()) === once, `quitting and restarting counted something (${once} → ${await reviews()})`);
    check((await overlay().locator('.guest-steps').innerText()).includes('✅'), 'the need already settled was lost by leaving');
    // up to A1 what the guest said stays in sight, and a refused card goes away; above that neither
    const cards = overlay().locator('button.option.quest'), gentle = await at(() => window.__t.levelIndex(window.__game.level()) <= 1);
    check((await overlay().locator('.known').count()) === (gentle ? 1 : 0), 'the notes on the guest were shown to the wrong players');
    const wrongCard = cards.filter({ hasNot: page.locator('span', { hasText: new RegExp(`^${visit[1].name}$`) }) }).first();
    await wrongCard.click();
    await wait();
    check((await cards.count()) === (gentle ? 3 : 4), `${await cards.count()} cards left after a refusal`);
    await suggest(visit[1]);
    for (const o of visit.slice(2)) {
      // each need opens with its own two questions; an answered one leaves no dead button
      { const n = await overlay().locator("button.option.ask").count(); check(n === 2, `the next need started with ${n} questions: ${(await overlay().innerText()).slice(0, 600)}`); };
      while (await overlay().locator('button.option.ask').count()) await overlay().locator('button.option.ask').first().click();
      await fits('both answers');
      await button(/Gợi ý/).click();
      await suggest(o);
    }
    await goSpot(visit[1].spot);
    await finished('guest', 'Khách chuyến phà');
  });

  await play('kitchen', 'Bếp Nana', async () => {
    const dish = await at(async () => {
      const [{ dishToday }, { ACTIONS }] = await Promise.all(['ui/kitchen', 'content/kitchen'].map((p) => import(`/src/${p}.ts`)));
      const t = window.__t, g = window.__game;
      const d = dishToday({ words: g.WORDS, save: g.save }, t.day());
      return { needs: d.needs.map((n) => ({ word: n.word, qty: n.qty })), steps: d.actions.map((a) => `${ACTIONS[a].icon} ${ACTIONS[a].vi}`) };
    });
    const open = async () => {
      await start('Bếp Nana');
      await fits('recipe');
      await button(/Đi lấy nguyên liệu/).click();
      await wait();
      await fits('tracker');
    };
    await open();
    // a player who cannot find a thing asks the way, and the arrow points right at it
    check(/Ở khu/.test(await page.locator('.tracker').innerText()), 'the kitchen does not say which part of the island to look in');
    // (a complete beginner has it from the start)
    if (level !== 'PreA1') await page.locator('.tracker').getByRole('button', { name: /Chỉ đường/ }).click();
    await fits('guided');
    check(await at((id) => { const g = window.__game, w = g.world.wordPositions().find((p) => p.id === id), t = g.world.target; return !!t && Math.hypot(t[0] - w.x, t[1] - w.z) < 0.1; }, dish.needs[0].word), 'the arrow does not point at the first ingredient');
    await touchThing(dish.needs[0].word);
    const once = await reviews();
    await closeAll();
    await page.locator('.tracker').getByRole('button', { name: 'Thôi' }).click();
    await open();
    // a thing fetched stays fetched; half of a pair is fetched again, and counts once
    const kept = dish.needs[0].qty === 1;
    check(!kept || (await page.locator('.tracker').innerText()).includes('(1/'), 'the ingredient already found was lost by leaving');
    if (!kept) await touchThing(dish.needs[0].word);
    check((await reviews()) === once, `the same ingredient counted twice after quitting and restarting (${once} → ${await reviews()})`);
    // one of the first ingredient is already in the basket
    for (const [i, need] of dish.needs.entries()) for (let k = i ? 0 : 1; k < need.qty; k++) await touchThing(need.word);
    await meet('n_nana');
    await fits('cooking');
    for (const step of dish.steps) await overlay().locator('.card').filter({ hasText: step }).click();
    await wait(1200);
    await finished('kitchen', 'Bếp Nana');
  });

  await play('journal', 'Một câu cho hôm nay', async () => {
    const write = async (text) => {
      const toTyping = button(/Tự gõ/);
      if (await toTyping.count()) await toTyping.click();
      await overlay().locator('input').fill(text);
      await button('Ghi vào nhật ký').click();
      await wait(300);
      await fits('writing');
    };
    await start('Một câu cho hôm nay');
    await fits('question');
    await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
    const sample = await told();
    // a sentence that starts wrongly is sent back, but its words may already count
    await write(`The the ${sample}`);
    const once = await reviews();
    await start('Một câu cho hôm nay');
    await write(`The the ${sample}`);
    check((await reviews()) === once, 'the same word counted twice after reopening');
    await write(`${sample.replace(/[.]$/, '')} the of went`);
    check((await at(() => window.__game.save.journal.length)) === 0, 'nonsense went into the diary');
    await write(sample);
    check((await at(() => window.__game.save.journal.length)) === 1, 'the sentence was not kept in the diary once');
    await finished('journal', 'Một câu cho hôm nay');
  });

  await play('lost', 'Lạc trong Sương', async () => {
    const lost = await at(async () => {
      const [{ makeLost }, { lostSpots }, { LOST_PLACES }] = await Promise.all(['game/lost', 'ui/lost', 'content/lost'].map((p) => import(`/src/${p}.ts`)));
      const t = window.__t, g = window.__game;
      const l = makeLost(t.day(), t.levelIndex(t.lv()), lostSpots({ save: g.save }));
      return { at: l.at, home: l.home, wrong: LOST_PLACES[l.choices.find((c) => c !== l.home)].name, right: LOST_PLACES[l.home].name };
    });
    const tracker = () => page.locator('.tracker');
    const call = async () => { await tracker().getByRole('button', { name: /Gọi ở đây/ }).click(); await wait(300); };
    const misses = () => at(() => window.__game.save.games.tried.filter((t) => t.startsWith('lost:miss:')).length);
    const before = await reviews();
    await start('Lạc trong Sương');
    await fits('description');
    await closeAll();
    await fits('tracker');
    await goSpot(lost.home);
    await call();
    await fits('nobody answers');
    // up to A1 the first wrong call costs nothing
    if (level === 'PreA1') { check((await misses()) === 0, 'the first wrong call of a beginner cost a try'); await closeAll(); await call(); }
    // and one call from close by is free for everybody: here that is so when the two places are neighbours
    if (!(await misses())) { await closeAll(); await call(); }
    await closeAll();
    check((await misses()) === 1, `a call in the wrong place cost ${await misses()} tries`);
    await tracker().getByRole('button', { name: 'Thôi' }).click();
    await start('Lạc trong Sương');
    // the panel hides the tracker, so it is closed before the hearts are read
    await closeAll();
    check((await misses()) === 1 && (await tracker().innerText()).split('❤').length === 3, 'starting again refilled the tries');
    await goSpot(lost.at);
    await call();
    await fits('found');
    await button(`Follow me. We are going to ${lost.wrong}.`).click();
    await wait();
    check((await misses()) === 2, 'a wrong destination cost nothing');
    await button(`Follow me. We are going to ${lost.right}.`).click();
    await wait();
    await fits('walking');
    await goSpot(lost.home);
    // finding the place described and understanding where they want to go: one answer each, first try only
    check((await reviews()) === before + 2, `the lost visitor recorded ${(await reviews()) - before} answers, not 2`);
    await finished('lost', 'Lạc trong Sương');
  });

  await play('race', 'Đua thuyền', async () => {
    const boat = () => at(() => { const { scene } = window.__race, r = scene.race; return { s: r.boat.s, lat: r.boat.lat, time: r.time, gate: r.gate, running: scene.running, over: r.over, ...r.result(), missed: r.missed.map((w) => w.id) }; });
    const fitsRace = async (where) => {
      const out = await at(() => [...document.querySelectorAll('.race-hud *, .race .modal')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.closest('.race-line') && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1); }).map((e) => e.className || e.tagName));
      check(!out.length, `${where}: off the screen: ${out.slice(0, 4).join(', ')}`);
    };
    /** sail on without drawing: `wrong` lists the gates to miss; stops after gate `until` */
    const sail = (wrong = [], until = 99, idle = false) => at(({ wrong, until, idle }) => {
      const { scene } = window.__race, r = scene.race, camera = window.__game.world.camera;
      for (let i = 0; i < 9000 && !r.over && r.gate <= until; i++) {
        let goal = 0;
        const rock = r.course.find((t) => t.kind === 'rock' && t.s > r.boat.s && t.s < r.boat.s + 15);
        if (r.question && r.gateS - r.boat.s < 34) { const n = r.question.choices.length; goal = -10 + ((r.question.choices.findIndex((c) => c.ok !== wrong.includes(r.gate)) + 0.5) * 20) / n; }
        else if (rock) goal = rock.lat > 0 ? rock.lat - 5 : rock.lat + 5;
        scene.helm = { steer: idle ? 1 : Math.max(-1, Math.min(1, (goal - r.boat.lat) / 2.5)), brake: idle, turbo: false };
        scene.update(1 / 30, i / 30, camera);
      }
    }, { wrong, until, idle });
    const begin = async (button) => { await overlay().getByRole('button', { name: button }).click(); await page.waitForFunction(() => window.__race.scene.running, null, { timeout: 60000 }); };
    const result = async () => { await page.locator('.race-stars').waitFor(); await wait(300); await fits('result'); await fitsRace('result'); };
    const memory = () => at(() => ({ ...window.__game.world.renderer.info.memory }));

    // from the boat by the pier, with real fingers and keys first
    await closeAll();
    await at(() => { const g = window.__game; /* the race does not call out to somebody on their first errands */ if (g.save.questsDone.length < 2) g.save.questsDone.push('q_arrival', 'q_colours'); g.world.teleport(6, 80); window.__stood = [g.world.pos.x, g.world.pos.z]; });
    await wait(600);
    await page.locator('button.interact').filter({ hasText: 'Đua thuyền' }).click();
    await fits('how to play');
    await fitsRace('how to play');
    check(!(await page.locator('.hud').isVisible()), 'the island buttons show over the race');
    await begin('Xuất phát');
    await page.keyboard.down('ArrowRight');
    await page.waitForFunction(() => window.__race.scene.race.boat.lat > 1.5);
    await page.keyboard.up('ArrowRight');
    const swipe = (type, x) => at(([type, x]) => document.querySelector('.race-sea').dispatchEvent(new PointerEvent(type, { pointerId: 1, clientX: x, clientY: 420, bubbles: true })), [type, x]);
    await at(() => { document.querySelector('.race-sea').setPointerCapture = () => {}; });
    await swipe('pointerdown', 120);
    await swipe('pointermove', 60);
    await page.waitForFunction(() => window.__race.scene.race.boat.lat < 0);
    await swipe('pointerup', 60);
    await page.keyboard.press('Escape');
    await overlay().getByRole('button', { name: 'Đua tiếp' }).waitFor();
    const still = await boat();
    await wait(500);
    check((await boat()).s === still.s, 'the boat goes on while paused');
    await fits('paused');
    await overlay().getByRole('button', { name: 'Đua tiếp' }).click();

    // up to the first question, read it the way the player sees it
    await at(() => { const { scene } = window.__race; for (let i = 0; i < 600 && !scene.race.question; i++) { scene.helm = { steer: 0, brake: false, turbo: false }; scene.update(1 / 30, i / 30, window.__game.world.camera); } });
    await page.locator('.race-ways').waitFor();
    await fitsRace('question');
    check((await page.locator('.race-ways > div[data-ok="true"]').count()) === 1, 'not exactly one right gate on the screen');
    check(await at(() => { const q = window.__race.scene.race.question; return window.__said.at(-1) === q.say; }), 'the question was not said');
    const start = await reviews();
    await sail([1]);
    let r = await boat();
    check(r.finished && r.right === r.gates - 1 && r.missed.length === 1, `first race: ${r.right}/${r.gates}, missed ${r.missed}`);
    check(r.stars >= 2, `only ${r.stars} stars for a good race`);
    const answered = (await reviews()) - start;
    check(answered > 0 && answered < r.gates, `${answered} answers recorded for ${r.gates} gates, one of them a repeat`);
    await result();
    const paid = await pays();
    const amount = (await at(() => window.__t.payFor('race', true))) + ((await state()).done.length === 3 ? 25 : 0);
    check(paid.length === 1 && paid[0] === amount, `expected one reward of ${amount}, saw [${paid}]`);
    check(await at((r) => { const best = Object.values(window.__game.save.race.best)[0]; return best.ms === r.ms && best.splits.length === r.gates; }, r), 'the record was not kept');

    // at once again, wrong everywhere and never at the helm: out of time, no pay, the record stays
    const coins = await at(() => window.__game.save.coins);
    const asked = await reviews();
    await begin('Đua lại');
    await sail([], 99, true);
    r = await boat();
    check(r.over && !r.finished && r.stars === 0, 'a boat held on the brake still finished');
    await result();
    check(!(await pays()).length, 'the second race of the day paid too');
    check(await at(() => { const s = window.__game.save; return s.race.runs === 2 && Object.values(s.race.best)[0].stars >= 2 && s.games.done.filter((d) => d === 'race').length === 1; }), 'a lost race changed the record');
    check((await at(() => window.__game.save.coins)) - coins <= 2 * ((await reviews()) - asked), 'coins came from more than answers');
    await overlay().getByRole('button', { name: 'Về bến' }).click();
    await wait(600);
    check(await at(() => { const g = window.__game, w = g.world; return !w.frozen && w.pos.x === window.__stood[0] && w.pos.z === window.__stood[1]; }), 'the player is not back on the pier');
    check(await page.locator('.hud').isVisible(), 'the island buttons did not come back');
    // the game corner opens it too, as often as wanted
    const trip = async () => {
      await openBoard();
      await entry('Đua thuyền').click();
      await wait(600);
      await overlay().getByRole('button', { name: 'Về bến' }).click();
      await wait(600);
      return memory();
    };
    // the first trips also upload parts of the island never seen before, so only the later ones tell
    const once = await trip(), twice = await trip();
    check(twice.geometries <= once.geometries + 2 && twice.textures <= once.textures + 1, `left behind on the graphics card: ${JSON.stringify(once)} → ${JSON.stringify(twice)}`);
  });

  await play('store', 'Kho của Rosa', async () => {
    await start('Kho của Rosa');
    const before = await reviews();
    for (let i = 0; i < 6; i++) {
      const { want } = await told();
      // any one of them is right when any one will do
      for (const id of want.exact ?? want.any.slice(-1)) await overlay().locator(`.card[data-id="${id}"]`).click();
      await button(/^Đưa/).click();
      if (i < 2) await fits('answered');
      if (!i) await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
      check(await overlay().getByText('Đúng ý Rosa').count() === 1 && !(await overlay().getByText('Chưa đúng').count()), `request ${i + 1} was marked wrong`);
      await button(/^Tiếp tục/).click();
    }
    check((await reviews()) > before, 'no answer was recorded');
    for (let i = 0; i < 2; i++) {
      if (!i) await fits('order');
      await overlay().getByRole('button', { name: (await told()).say, exact: true }).click();
      check(await overlay().getByText('Pip mang đúng').count() === 1, `order ${i + 1} was marked wrong`);
      await button(/^Tiếp tục/).click();
    }
    await finished('store', 'Kho của Rosa');
  });

  await play('gate', 'Trạm gác bến phà', async () => {
    await start('Trạm gác bến phà');
    for (let n = 0; n < 4; n++) {
      const answer = await told();
      // the first trip is got wrong twice: the ferry still leaves and the game can still be won
      if (!n) for (let k = 0; k < 2; k++) { await button(/^Mở cổng/).click(); if (!k) { check(await overlay().locator('.card.marked').count() === 1, 'nobody was pointed out after a miss'); await page.screenshot({ path: `test-results/play-${level}-${game}.png` }); } }
      else {
        for (const [i, ok] of answer.entries()) if (ok) await overlay().locator('.card').nth(i).click();
        await button(/^Mở cổng/).click();
      }
      if (n < 2) await fits(n ? 'answered' : 'missed');
      check(await overlay().getByText('Đúng người rồi').count() === (n ? 1 : 0), `trip ${n + 1} was judged wrongly`);
      await button(/^Tiếp tục/).click();
    }
    await finished('gate', 'Trạm gác bến phà');
  });

  await play('lamp', 'Đèn thời gian', async () => {
    await start('Đèn thời gian');
    const before = await reviews(), rounds = level === 'PreA1' || level === 'A1' ? 3 : 5;
    for (let n = 0; n < rounds; n++) {
      const t = await told();
      // the first afternoon is got wrong twice: the lamp shows the hour and the game goes on
      if (!n) { await fits('lamp'); await button(/Thắp đèn/).click(); await fits('missed'); await page.screenshot({ path: `test-results/play-${level}-${game}.png` }); await button(/Thắp đèn/).click(); }
      else {
        await overlay().locator('.lamp-slider').fill(String(t - (n === 1 && t ? 1 : 0)));
        if (n === 1 && t) await button('Tới 10 phút').click();
        await button(/Thắp đèn/).click();
      }
      check(await overlay().getByText('Đèn sáng!').count() === (n ? 1 : 0), `afternoon ${n + 1} was judged wrongly`);
      // left after the second one, the game goes on with the third
      if (n === 1) { await start('Đèn thời gian'); check((await overlay().innerText()).includes(`Buổi chiều 3/${rounds}`), 'reopening went back to the first afternoon'); } else await button(/^Tiếp tục/).click();
    }
    check((await reviews()) === before + rounds, 'each afternoon should record one answer');
    await finished('lamp', 'Đèn thời gian');
  });

  await play('momo', 'Momo làm theo lời', async () => {
    await start('Momo làm theo lời');
    await fits('yard');
    await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
    if (await button('🧩 Chọn từ').count()) { await button('🧩 Chọn từ').click(); await fits('boxes'); }
    await button('⌨️ Tự gõ').click();
    const say = async (text) => { await overlay().locator('input').fill(text); await overlay().locator('input').press('Enter'); };
    await say('Please juggle the fish');
    check(await overlay().getByText('understand').count() === 1, 'nonsense was not questioned');
    await say('Please fly to the moon');
    for (let n = 0; n < 3; n++) {
      const line = await told();
      // the last task is done with the boxes
      if (n === 2) {
        await button('🧩 Chọn từ').click();
        const parts = [...line.matchAll(/put (the .+?) (in|on|under|behind|next to) (the \w+)/gi)];
        for (const [k, [, ...words]] of parts.entries()) {
          if (k) await button(/và một việc nữa/).click();
          for (const w of words) await overlay().locator('.momo-word').filter({ hasText: new RegExp(`^(\\S+ )?${w}`) }).first().click();
        }
        await fits('sentence in boxes');
        await button('Nói với Momo').click();
      } else await say(line);
      check(await overlay().getByText('Giống hệt tranh').count() === 1, `not done after “${line}”`);
      // two sentences Momo could not follow cost the first task a star; a clean one keeps all three
      check((await overlay().getByText('Giống hệt tranh').innerText()).split('⭐').length - 1 === (n ? 3 : 2), `task ${n + 1} gave the wrong number of stars`);
      await fits('done');
      await button(/^Tiếp tục/).click();
      if (n < 2 && !(await overlay().locator('input').count())) await button('⌨️ Tự gõ').click();
    }
    await finished('momo', 'Momo làm theo lời');
  });

  await play('messenger', 'Người đưa lời', async () => {
    const list = await at(async () => {
      const [g, util, prof] = await Promise.all([import('/src/game/messenger.ts'), import('/src/core/util.ts'), import('/src/learning/proficiency.ts')]);
      const s = window.__game.save;
      return g.todaysMessages(util.dayKey(), prof.levelIndex(window.__game.level()), new Set(window.__game.world.npcs.map((o) => o.npc.id)));
    });
    await start('Người đưa lời');
    const before = await reviews();
    for (const [i, m] of list.entries()) {
      await meet(m.from);
      if (!i) await fits('message');
      await button(/Đã nhớ/).click();
      await meet(m.to);
      const pieces = await at(async (told) => (await import('/src/game/daily.ts')).loosePieces(told, window.__game.WORDS), m.told);
      // from B2 on the report is typed, and a long run can lift the player that far
      const box = overlay().locator('input');
      if (await box.count()) { await box.fill(m.told); await box.press('Enter'); } else await chips(pieces.slice(await overlay().locator('.built button').count()), '.pieces .chips');
      await fits('told');
      check(await overlay().getByText('Đưa lời đúng').count() === 1, `report ${i + 1} was marked wrong`);
      await button(/^Tiếp tục/).click();
    }
    check((await reviews()) === before + list.length, 'each message should record one answer');
    await finished('messenger', 'Người đưa lời');
  });

  await play('tact', 'Nói sao cho phải', async () => {
    // a browser that can recognise speech (a stand-in that never listens): the first game that can be
    // spoken asks once about the microphone, and says where the voice goes
    const asked = await at(() => {
      Object.defineProperty(window, 'SpeechRecognition', { value: class { start() {} abort() {} }, configurable: true });
      return window.__game.save.settings.micAsked;
    });
    await start('Nói sao cho phải');
    check((await overlay().locator('.mic-offer').count()) === (asked ? 0 : 1), 'the microphone question should come exactly once');
    if (!asked) {
      check((await overlay().locator('.mic-offer').innerText()).includes('máy chủ của hãng trình duyệt'), 'the microphone question must say where the voice may go');
      await overlay().locator('.mic-offer').getByRole('button', { name: 'Để sau' }).click();
      check(await at(() => window.__game.save.settings.micAsked && !window.__game.save.settings.mic), 'declining the microphone was not remembered');
      check((await overlay().locator('.mic-offer').count()) === 0, 'the microphone question stayed after it was answered');
    }
    await at(() => Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true }));
    await button(/Bắt chuyện/).click();
    for (let i = 0; i < 4; i++) {
      const text = await told();
      if (!i) { await button('Dịch các câu').click(); await fits('talk'); }
      await overlay().locator('.option').filter({ has: page.locator(`xpath=./span[normalize-space(.)=${JSON.stringify(text)}]`) }).click();
      await fits('answered');
      if (!i) await page.screenshot({ path: `test-results/play-${level}-${game}.png` });
      await button(/^Tiếp tục/).click();
    }
    check(await overlay().locator('.ending.won').count() === 1, 'the best replies did not win');
    await finished('tact', 'Nói sao cho phải');
  });

  await play('friends', 'Tình bạn', async () => {
    const last = await at(async () => {
      const { STORIES } = await import('/src/content/stories.ts'), s = window.__game.save, mine = STORIES.filter((x) => x.npc === 'n_nana');
      s.friends.games.n_nana = 9;
      s.friends.read.push(mine[0].id, mine[1].id);
      window.__game.commit();
      return { title: mine[2].title.en, right: mine[2].options[mine[2].answer] };
    });
    await meet('n_nana');
    await fits('talk');
    await overlay().getByRole('button', { name: last.title }).click();
    await fits('story');
    await overlay().getByRole('button', { name: last.right, exact: true }).click();
    await fits('keepsake');
    check(await overlay().locator('.keepsake').count() === 1, 'a true friend gave nothing');
    check(await at(() => window.__game.save.yard.includes('w_recipe') && window.__game.world.yard.has('w_recipe')), 'the keepsake is not standing in the yard');
    await closeAll();
    await pays();
  });

  await play('spill', 'Xe đổ đồ', async () => {
    await closeAll();
    const spill = async () => { await at(() => { const [x, z] = window.__game.SPOT_POS.fountain; window.__game.world.teleport(x + 9, z + 3); window.__said.length = 0; window.__game.startSpill('Pip'); }); await wait(300); };
    const drops = () => at(() => window.__game.world.dropPositions());
    await spill();
    check((await drops()).length === 4, 'four things should roll out');
    await fits('event');
    const coins = (await state()).coins;
    // walk onto each in turn: the wrong ones are named and taken away, the right one ends it
    for (const d of await drops()) {
      if (!(await drops()).length) break;
      await at(({ x, z }) => window.__game.world.teleport(x, z), d);
      await wait(350);
    }
    check(!(await drops()).length, 'the event did not end');
    check((await state()).coins > coins, 'no thanks for the right thing');
    check(!(await page.locator('.tracker').innerText()).includes('đánh rơi'), 'the event stayed on the tracker');
    await pays();
  });

  await play('tower', 'Tháp Sương', async () => {
    /** the right answer to the question on screen: an option's value, or what to type */
    const solve = () => at(async () => {
      const [{ WORDS }, { DRILLS }] = await Promise.all([import('/src/content/words.ts'), import('/src/content/drills.ts')]);
      const box = [...document.querySelectorAll('.overlay')].at(-1);
      const text = (box.querySelector('.prompt')?.textContent ?? '').replace('🔊', '').trim();
      const options = [...box.querySelectorAll('.option')].map((o) => o.dataset.v);
      const drill = DRILLS.find((d) => d.prompt === text && options.includes(d.answer));
      if (drill) return { option: drill.answer };
      const word = WORDS.find((w) => options.includes(w.id) && w.en === (text || window.__said.at(-1)));
      if (word) return { option: word.id };
      const typed = WORDS.find((w) => `${w.icon} ${w.vi}`.trim() === text) ?? WORDS.find((w) => text.includes('_____') && w.ex.replace(new RegExp(`(?<![A-Za-z])${w.en}(?![A-Za-z])`, 'i'), '_____') === text);
      return { type: typed?.en };
    });
    const paid = [];
    let climbed = 0;
    const climb = async (rights) => {
      await overlay().getByRole('button', { name: /Leo thôi/ }).click();
      for (let i = 0; i < 40 && !(await button('Leo lại').count()); i++) {
        await fits('climbing');
        if (await overlay().getByText('Chiếu nghỉ').count()) { await overlay().locator('.option').first().click(); continue; }
        await overlay().locator('.door').first().click();
        await overlay().locator('.challenge').waitFor();
        await wait(250);
        await fits('question');
        const r = i < rights ? await solve() : {};
        if (r.option) await overlay().locator(`.option[data-v="${r.option.replace(/"/g, '\\"')}"]`).click();
        else if (r.type) { await overlay().locator('input').fill(r.type); await overlay().locator('input').press('Enter'); check(await button(/^Tiếp tục/).count() === 1, 'Enter skipped past the result of a typed answer'); }
        else await overlay().getByRole('button', { name: /Chưa nhớ/ }).click();
        await button(/^Tiếp tục/).click();
      }
      await wait(300);
      await fits('result');
      climbed = await at(() => window.__game.save.tower.best);
    };
    await start('Tháp Sương');
    const coins = (await state()).coins;
    await climb(8);
    check(climbed >= 5, `eight right answers only climbed to ${climbed}`);
    check((await state()).done.includes('tower') && (await state()).coins > coins, 'the first climb of the day did not pay');
    const after = (await state()).done.length;
    await button('Leo lại').click();
    await climb(0);
    check((await state()).done.length === after, 'a second climb counted as another game');
    check(climbed >= 5, 'a poor climb lowered the record');
    await closeAll();
    await pays();
  });

  game = 'after reload';
  const s = await state();
  await page.reload();
  await page.getByRole('button', { name: /Chơi tiếp/ }).click();
  await wait(800);
  const after = await state();
  check(after.coins === s.coins && after.done.length === s.done.length, `reward state changed: ${s.coins}/${s.done.length} → ${after.coins}/${after.done.length}`);
  await openBoard();
  const left = await page.locator('.overlay button.option:not([disabled])').filter({ hasNotText: 'Chơi lại' }).locator('span').allInnerTexts().then((all) => all.filter((t) => !t.includes('Đua thuyền') && !t.includes('Tháp Sương')));
  check(!!process.env.ONLY || !left.length, `not finished (no script for it in this test, or it failed above): ${left.join(', ')}`);
  await closeAll();
  game = 'page';
  check(!errors.length, `errors: ${errors.join(' | ')}`);
  await context.close();
}

// Pre-A1 asks whole questions for you; B1 has you build them, so both paths get played.
// LEVEL=B1 runs one level, so that two can run side by side
for (const level of process.env.LEVEL ? [process.env.LEVEL] : ['PreA1', 'B1']) await run(level);
await browser.close();
if (!process.env.ONLY) writeFileSync(`test-results/games-sizes-${process.env.LEVEL ?? 'all'}.json`, JSON.stringify(sizes, null, 1));
console.log(failures.length ? `\n${failures.length} of ${checks} checks failed:\n- ${failures.join('\n- ')}` : `\nAll ${checks} checks passed.`);
process.exit(failures.length ? 1 : 0);
