// Plays every game in the game corner on a small phone: `npm run e2e:games` (needs a dev server; E2E_URL to point elsewhere).
// For each game: it can be finished, pays once, records no answer twice when reopened, throws nothing and never overflows sideways.
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const url = process.env.E2E_URL ?? 'http://localhost:5173/';
mkdirSync('test-results', { recursive: true });
const browser = await chromium.launch({ channel: process.env.E2E_CHANNEL ?? 'msedge', args: ['--mute-audio', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const failures = [];
let checks = 0;

async function run(level) {
  const context = await browser.newContext({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });
  // Tests must be silent, speech included. The stub still offers an English voice so the listening games open.
  await context.addInitScript(() => {
    window.__said = [];
    speechSynthesis.speak = (u) => window.__said.push(u.text);
    speechSynthesis.cancel = () => {};
    speechSynthesis.getVoices = () => [{ lang: 'en-US', localService: true, name: 'stub', voiceURI: 'stub', default: true }];
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: class { constructor(t) { this.text = t; } } });
    for (const k of ['AudioContext', 'webkitAudioContext', 'SpeechRecognition', 'webkitSpeechRecognition']) Object.defineProperty(window, k, { value: undefined });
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
    const menu = page.getByRole('button', { name: 'Trò chơi' });
    if (!(await menu.isVisible())) await page.getByRole('button', { name: /Thêm/ }).click();
    await menu.click();
  };
  const entry = (name) => page.locator('.overlay button.option').filter({ has: page.locator('span', { hasText: name }) });
  const start = async (name) => { await openBoard(); await fits('board'); await entry(name).click(); await wait(); };
  /** the game is over: one reward, marked done, and no way to play it for pay again */
  const finished = async (id, name) => {
    await wait(400);
    await fits('result');
    const paid = await pays();
    const s = await state();
    check(s.done.filter((d) => d === id).length === 1, `not marked done once: ${s.done}`);
    check(s.stamps === 1, `stamps = ${s.stamps}`);
    await openBoard();
    check(await entry(name).isDisabled(), 'can be started again after finishing');
    // the third game of the day brings the bonus with it
    const amount = s.done.length === 3 ? 40 : 15;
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

  await page.goto(url);
  await page.getByRole('button', { name: /Bắt đầu/ }).click();
  await page.getByRole('textbox').fill('Tester');
  await page.getByRole('button', { name: /Xong/ }).click();
  await page.getByRole('button', { name: /mới bắt đầu/ }).click();
  await wait(1200);
  // every zone open and every word awake, so every game can be played
  await at((level) => {
    const g = window.__game;
    g.world.onWisp = () => {};
    g.save.placed = level;
    for (const w of g.WORDS) if (w.zone && !g.save.awakened.includes(w.id)) { g.save.awakened.push(w.id); g.world.awaken(w.id); }
    g.commit();
    window.__pays = [];
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => {
      // the reward shows either as a toast or as a line on the closing panel
      const hit = n.matches?.('p, .toast') && n.textContent.match(/^🎲 \+(\d+)/);
      if (hit) window.__pays.push(+hit[1]);
    }))).observe(document.body, { childList: true, subtree: true });
  }, level);
  await closeAll();
  // the day, level and content the games are built from, read the way the game reads them
  await at(async () => {
    const [daily, util, market, mystery, ui, guest, content, prof] = await Promise.all(['game/daily', 'core/util', 'game/market', 'game/mystery', 'ui/mystery', 'game/guest', 'content/daily', 'learning/proficiency'].map((p) => import(`/src/${p}.ts`)));
    const s = window.__game.save;
    window.__t = { ...daily, ...util, ...market, ...mystery, ...ui, ...guest, ...content, ...prof, lv: () => prof.workingLevel(s.evidence, s.placed), day: () => util.dayKey() };
  });

  const play = async (id, name, body) => {
    game = id;
    console.log(`[${level}] ${id}`);
    try { await body(); } catch (e) {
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
    const answer = await at(() => window.__game.WORDS.find((w) => w.id === window.__game.save.games.rounds.secret[0]).en);
    await guess('z'.repeat(answer.length));
    await fits('playing');
    await start('Chữ bí mật');
    check((await overlay().innerText()).includes('Còn 5 lượt'), 'reopening gave the spent guess back');
    const before = await reviews();
    await guess(answer);
    check((await reviews()) === before + 1, 'solving did not record one answer');
    await finished('secret', 'Chữ bí mật');
  });

  await play('pairs', 'Lật cặp', async () => {
    await start('Lật cặp');
    const card = (i) => overlay().locator('.card').nth(i);
    const seen = [];
    for (let k = 0; k < 12; k += 2) {
      for (const i of [k, k + 1]) {
        if (!(await card(i).isDisabled())) await card(i).click();
        seen[i] = (await card(i).innerText()).trim();
      }
      await wait(1000);
    }
    await fits('playing');
    const matches = await at((seen) => seen.flatMap((t, i) => window.__game.WORDS.filter((w) => w.en === t && seen.includes(w.vi)).slice(0, 1).map((w) => [i, seen.indexOf(w.vi)])), seen);
    check(matches.length === 6, `found ${matches.length} of 6 pairs`);
    for (const pair of matches) {
      if (!(await overlay().locator('.card').count())) break;
      for (const i of pair) if (!(await card(i).isDisabled())) await card(i).click();
      await wait();
    }
    await finished('pairs', 'Lật cặp');
  });

  await play('order', 'Ghép câu', async () => {
    const answer = async () => {
      const vi = (await overlay().locator('.modal-body > .vi').first().innerText()).trim();
      const sentence = await at((vi) => window.__game.WORDS.find((w) => w.exVi === vi).ex, vi);
      await chips(sentence.trim().split(/\s+/));
      await fits('answered');
      await button(/^Tiếp$/).click();
    };
    await start('Ghép câu');
    await answer();
    const once = await reviews();
    await start('Ghép câu');
    await answer();
    check((await reviews()) === once, 'the same sentence counted twice after reopening');
    for (let q = 1; q < 5; q++) await answer();
    await finished('order', 'Ghép câu');
  });

  await play('dictation', 'Nghe rồi gõ', async () => {
    const answer = async () => {
      const said = await at(() => window.__said.at(-1));
      await overlay().locator('input').fill(said);
      await overlay().locator('input').press('Enter');
      await wait();
      await fits('answered');
      await button(/^Tiếp$/).click();
      await wait();
    };
    await start('Nghe rồi gõ');
    await answer();
    const once = await reviews();
    await start('Nghe rồi gõ');
    await answer();
    check((await reviews()) === once, 'the same sentence counted twice after reopening');
    for (let q = 1; q < 5; q++) await answer();
    await finished('dictation', 'Nghe rồi gõ');
  });

  await play('groups', 'Bốn giỏ', async () => {
    const puzzle = await at(() => window.__t.groupRound(window.__t.lv(), window.__t.day()));
    const tap = (w) => overlay().locator('.card').filter({ has: page.locator(`xpath=self::*[normalize-space(text())="${w}"]`) }).click();
    await start('Bốn giỏ');
    await fits('playing');
    const before = await reviews();
    for (const g of puzzle.groups) for (const w of g.words) await tap(w);
    check((await reviews()) === before, 'baskets recorded language answers');
    await finished('groups', 'Bốn giỏ');
  });

  await play('market', 'Chợ phiên', async () => {
    const stalls = await at(() => {
      const t = window.__t;
      return t.makeMarket(t.day(), t.levelIndex(t.lv())).stalls.map((s) => ({ icon: window.__game.WORDS.find((w) => w.id === s.good.word).icon, ask: s.ask, offer: s.offers[1], line: null }));
    });
    const findAndPrice = async (s) => {
      await overlay().locator(`.card[aria-label="${s.icon}"]`).click();
      await button(/^How much (is it|are they)\?$/).click();
      await fits('price');
      await overlay().getByRole('button', { name: String(s.ask), exact: true }).click();
      await wait();
    };
    await start('Chợ phiên');
    await findAndPrice(stalls[0]);
    const once = await reviews();
    await start('Chợ phiên');
    await findAndPrice(stalls[0]);
    check((await reviews()) === once, 'the same stall counted twice after reopening');
    for (let i = 0; i < stalls.length; i++) {
      if (i) await findAndPrice(stalls[i]);
      await fits('haggling');
      // the middle offer is always one the seller takes
      const words = await at((n) => window.__t.inWords(n), stalls[i].offer);
      await overlay().locator('button.option').filter({ hasText: new RegExp(`(^|[^a-z-])${words}([^a-z-]|$)`, 'i') }).click();
      await button(/^I will take (it|them)/).click();
      await wait();
    }
    check((await overlay().innerText()).includes(`Mua đủ cả ${stalls.length} món`), 'paying the fair price did not buy everything');
    await finished('market', 'Chợ phiên');
  });

  await play('radio', 'Đài Tiếng Vọng', async () => {
    const tracker = () => page.locator('.tracker').innerText();
    /** do the next thing the bulletin asks; returns its kind, or null when it is over */
    const step = async () => {
      const task = await at(async () => {
        const n = +(document.querySelector('.tracker').innerText.match(/\((\d+)\/\d+\)/)?.[1] ?? 0);
        if (!n) return null;
        const { PLACES } = await import('/src/game/jobs.ts');
        const g = window.__game;
        const line = window.__said.findLast((t) => t.startsWith('Good morning')).split(/(?=First,|Then,|After that,|Finally,)/)[n];
        let m;
        if ((m = line.match(/say hello to (.+)\./))) return { kind: 'talk', id: g.world.npcs.find((o) => o.npc.name === m[1]).npc.id };
        if ((m = line.match(/find the (.+)\./))) return { kind: 'touch', id: g.WORDS.find((w) => w.en === m[1] && w.zone).id };
        const name = [...line.matchAll(/go to ([^.:]+)/g)].at(-1)[1];
        return { kind: 'go', id: PLACES.find((p) => p[1] === name)[0] };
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
    if (kind === 'touch') {
      const once = await reviews();
      await restart();
      let again = await step();
      while (again && again !== 'touch') again = await step();
      check((await reviews()) === once, `the same object counted twice after quitting and restarting (${once} → ${await reviews()})`);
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
    check(await overlay().getByRole('button', { name: kase.culprit }).isDisabled(), 'could accuse before questioning anyone');
    const before = await reviews();
    for (const id of kase.suspects.slice(0, 2)) {
      await meet(id);
      await overlay().locator('.chips').first().locator('button').first().click();
      if (kase.lv >= 2) await chips(kase.question.split(' '), '.modal-body > div:last-child .chips');
      await wait();
      await fits('questioning');
    }
    if (kase.witnesses.length) {
      await meet('n_pip');
      check(await overlay().getByRole('button', { name: kase.culprit }).isDisabled(), 'could accuse before hearing every witness');
      for (const id of kase.witnesses) await meet(id);
    }
    await meet('n_pip');
    await overlay().getByRole('button', { name: kase.culprit }).click();
    check((await reviews()) === before, 'the case recorded language answers');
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
      await chips(o.sentence.split(/\s+/), '.say .chips');
      await wait();
    };
    const open = async () => {
      await start('Khách chuyến phà');
      await meet('n_marlo');
      await fits('asking');
      await overlay().locator('button.option:not([disabled])').first().click();
      await fits('answer');
      await button(/Gợi ý/).click();
      await fits('suggesting');
    };
    await open();
    await suggest(visit[0]);
    const once = await reviews();
    await closeAll();
    await page.locator('.tracker').getByRole('button', { name: 'Thôi' }).click();
    await open();
    await suggest(visit[0]);
    check((await reviews()) === once, `the same suggestion counted twice after quitting and restarting (${once} → ${await reviews()})`);
    for (const o of visit.slice(1)) await suggest(o);
    await goSpot(visit[1].spot);
    await finished('guest', 'Khách chuyến phà');
  });

  await play('kitchen', 'Bếp Nana', async () => {
    const dish = await at(async () => {
      const [{ makeDish }, { reachableFood }, { ACTIONS }] = await Promise.all(['game/kitchen', 'ui/kitchen', 'content/kitchen'].map((p) => import(`/src/${p}.ts`)));
      const t = window.__t, g = window.__game;
      const d = makeDish(t.day(), t.levelIndex(t.lv()), reachableFood({ words: g.WORDS, save: g.save }));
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
    await touchThing(dish.needs[0].word);
    const once = await reviews();
    await closeAll();
    await page.locator('.tracker').getByRole('button', { name: 'Thôi' }).click();
    await open();
    await touchThing(dish.needs[0].word);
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
    const sample = await at(async () => {
      const { todaysQuestion } = await import('/src/game/journal.ts');
      const t = window.__t;
      return todaysQuestion(t.day(), t.levelIndex(t.lv()), window.__game.save.journal).sample;
    });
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
    // a sentence that starts wrongly is sent back, but its words may already count
    await write(`Zz ${sample}`);
    const once = await reviews();
    await start('Một câu cho hôm nay');
    await write(`Zz ${sample}`);
    check((await reviews()) === once, 'the same word counted twice after reopening');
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
    check((await reviews()) === before, 'the lost visitor recorded language answers');
    await finished('lost', 'Lạc trong Sương');
  });

  game = 'after reload';
  const s = await state();
  await page.reload();
  await page.getByRole('button', { name: /Chơi tiếp/ }).click();
  await wait(800);
  const after = await state();
  check(after.coins === s.coins && after.done.length === s.done.length, `reward state changed: ${s.coins}/${s.done.length} → ${after.coins}/${after.done.length}`);
  await openBoard();
  const left = await page.locator('.overlay button.option:not([disabled]) span').allInnerTexts();
  check(!left.length, `not finished (no script for it in this test, or it failed above): ${left.join(', ')}`);
  await closeAll();
  game = 'page';
  check(!errors.length, `errors: ${errors.join(' | ')}`);
  await context.close();
}

// Pre-A1 asks whole questions for you; B1 has you build them, so both paths get played.
// LEVEL=B1 runs one level, so that two can run side by side
for (const level of process.env.LEVEL ? [process.env.LEVEL] : ['PreA1', 'B1']) await run(level);
await browser.close();
console.log(failures.length ? `\n${failures.length} of ${checks} checks failed:\n- ${failures.join('\n- ')}` : `\nAll ${checks} checks passed.`);
process.exit(failures.length ? 1 : 0);
