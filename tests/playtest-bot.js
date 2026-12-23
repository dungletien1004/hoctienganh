// A simulated player for tests/playtest.mjs. Runs in the page, on the dev server, and presses the real interface.
// It is NOT a person: it knows the right answer and gets it wrong on purpose at a set rate, it never gets bored,
// and it does not read. It walks: the game's own steps are run one after another without drawing them, so walls,
// detours and wisps are met as a player would meet them, and the time they take is counted. It is tapping the ground,
// in the game's terms; where that gets stuck it is put at its goal and the place is counted.
window.__persona = async function (cfg) {
  const g = window.__game;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const LV = ['PreA1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  let seed = cfg.seed;
  const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const any = (list) => list[Math.floor(rnd() * list.length)];
  /** chance of a right answer: the set rate at or below the player's level, a quarter less for each band above */
  const chance = (level) => { const d = LV.indexOf(level) - LV.indexOf(cfg.level); return Math.max(0.15, Math.min(0.97, d <= 0 ? cfg.acc - d * 0.04 : cfg.acc - 0.25 * d)); };
  const lucky = (level) => rnd() < chance(level);

  // assumed seconds a person spends on each kind of screen; walking is distance / speed
  const COST = { card: 7, pick: 6, type: 11, line: 5, step: 5, look: 3 };
  let clock = 0;
  const count = {}, timeline = [], unknown = {}, spent = { cards: 0, questions: 0, outside: 0, talk: 0, tasks: 0, walking: 0, other: 0 };
  const inc = (k, n = 1) => (count[k] = (count[k] ?? 0) + n);
  const spend = (bucket, s) => { clock += s; spent[bucket] += s; };
  const mark = (what) => timeline.push(`${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')} ${what}`);

  const top = () => [...document.querySelectorAll('.overlay')].at(-1);
  const btn = (root, re) => [...root.querySelectorAll('button')].find((b) => !b.disabled && !b.hidden && b.offsetParent !== null && re.test(b.textContent.trim()));
  const tracker = () => document.querySelector('.tracker');
  const dist = (x, z) => Math.hypot(g.world.pos.x - x, g.world.pos.z - z);
  /** something came up on the way (a wisp): whatever the walk was for has to wait */
  let interrupted = false;
  const wisp = g.world.onWisp;
  g.world.onWisp = (z) => { inc('gặp Đốm Sương'); wisp(z); };
  const stuckAt = {};
  /** `reach`: how close is close enough; a named place counts from a few steps off, and its middle may be a building */
  /** time spent standing on the island, reading or thinking: the world goes on meanwhile, wisps included */
  const stand = (bucket, s) => {
    const w = g.world;
    for (let t = 0; t < s && !w.frozen && !g.busy(); t += 0.05) { w.update(0.05, { x: 0, y: 0 }); clock += 0.05; spent[bucket] += 0.05; }
  };
  const go = (x, z, off = 1.2, reach = 0.8) => {
    interrupted = false;
    const tx = x + off, tz = z + off * 0.4, w = g.world, legs = dist(tx, tz);
    const busy = () => w.frozen || !!g.hunt() !== hunting || g.busy();
    const hunting = !!g.hunt();
    let t = 0, tries = 0;
    while (Math.hypot(w.pos.x - tx, w.pos.z - tz) > reach && t < legs / 9 * 3 + 6) {
      if (!w.goal) {
        // a person taps again, a little to one side
        if (tries++ > 5) break;
        const side = tries > 1 ? (tries % 2 ? 6 : -6) : 0, near = Math.hypot(w.pos.x - tx, w.pos.z - tz);
        const nx = (tx - w.pos.x) / near, nz = (tz - w.pos.z) / near;
        w.goal = side ? { x: w.pos.x - nz * side + nx * 2, z: w.pos.z + nx * side + nz * 2, stuck: 0 } : { x: tx, z: tz, stuck: 0 };
        if (side) { for (let k = 0; k < 30 && w.goal; k++) { w.update(0.04, { x: 0, y: 0 }); t += 0.04; if (busy()) break; } w.goal = { x: tx, z: tz, stuck: 0 }; }
      }
      const px = w.pos.x, pz = w.pos.z;
      w.update(0.04, { x: 0, y: 0 });
      t += 0.04;
      count['metres'] = (count['metres'] ?? 0) + Math.hypot(w.pos.x - px, w.pos.z - pz);
      if (busy()) { interrupted = true; break; }
    }
    w.goal = null;
    spend('walking', t);
    if (!interrupted && Math.hypot(w.pos.x - tx, w.pos.z - tz) > reach) {
      const key = `${Math.round(x)},${Math.round(z)}`;
      stuckAt[key] = (stuckAt[key] ?? 0) + 1;
      inc('kẹt đường đi');
      g.world.teleport(tx, tz);
    }
    return !interrupted;
  };
  // the game learns where the player stands once a frame: wait for two before pressing, or the button still belongs to the last place
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const press = async () => { if (interrupted) return ''; await sleep(120); await frames(); const b = document.querySelector('.interact'); if (b && !b.hidden) { b.click(); return b.textContent; } return ''; };
  const quest = () => (g.save.quest ? g.QUESTS.find((q) => q.id === g.save.quest.id) : null);

  const watch = { quests: 0, zones: 1, level: '', boss: false };
  const notice = () => {
    if (g.save.questsDone.length !== watch.quests) { watch.quests = g.save.questsDone.length; mark(`xong nhiệm vụ ${g.save.questsDone.at(-1)} (${g.QUESTS.find((q) => q.id === g.save.questsDone.at(-1))?.level})`); }
    if (g.world.unlocked.size !== watch.zones) { watch.zones = g.world.unlocked.size; mark(`mở khu: ${[...g.world.unlocked].join(', ')}`); }
    const lv = (document.querySelector('.stats span:nth-child(2)')?.textContent ?? '').split(' · ')[0];
    if (lv !== watch.level) { watch.level = lv; mark(`trình độ hiện ${lv}`); }
    if (!watch.boss && g.world.bosses.size) { watch.boss = true; mark('Sương Chúa xuất hiện'); }
    const tr = tracker()?.textContent ?? '';
    if (!watch.out && /hết việc đúng mức/.test(tr)) { watch.out = true; mark('bảng chỉ đường: “đã làm hết việc đúng mức”, mời Tháp Sương, trò hôm nay, ôn tập'); }
    for (const t of document.querySelectorAll('#toasts .toast')) if (/^📚 Bạn đã gặp/.test(t.textContent) && !t.dataset.seen) { t.dataset.seen = '1'; inc('lời báo tiến bộ (mỗi 10 từ)'); }
  };

  /** one screen of a panel; returns false when nothing could be done with it */
  async function panel(m) {
    const title = m.querySelector('h2')?.textContent ?? '';
    const q = quest(), step = q ? q.steps[g.save.quest.step] : null;
    if (m.querySelector('.modal') && m.querySelector('.modal').scrollHeight > innerHeight + 4) inc('màn phải cuộn');

    // the question about the microphone
    const offer = m.querySelector('.mic-offer');
    if (offer) { inc('được hỏi micro'); btn(offer, cfg.mic ? /^Bật micro/ : /^Để sau/)?.click(); return true; }

    // a quest above the player's level
    if (/cao hơn mức của bạn/.test(title)) {
      inc('bảng báo dốc'); mark(`báo dốc: ${m.querySelector('.prompt')?.textContent.slice(0, 70)}`);
      spend('other', COST.look * 2);
      (cfg.careful ? btn(m, /^🎯 Luyện/) ?? btn(m, /^Cứ làm luôn/) : btn(m, /^Cứ làm luôn/)).click();
      if (cfg.careful) inc('chọn luyện trước');
      return true;
    }

    // a question with a known answer
    const ch = m.querySelector('.challenge');
    if (ch) {
      const next = btn(ch, /^Tiếp tục →/);
      if (next) { next.click(); return true; }
      const { answer, level, kind } = ch.dataset;
      const reveal = btn(ch, /^Hiện lựa chọn/);
      if (reveal) { (cfg.acc > 0.8 && btn(ch, /Tự gõ/) ? btn(ch, /Tự gõ/) : reveal).click(); return true; }
      if (ch.dataset.done) return false;
      ch.dataset.done = '1';
      const ok = lucky(level);
      inc(ok ? 'câu đúng' : 'câu sai'); inc(`${kind}: ${ok ? 'đúng' : 'sai'}`);
      const input = ch.querySelector('input[type=text]:not(:disabled)');
      const tiles = [...ch.querySelectorAll('.rack .tile')];
      const options = [...ch.querySelectorAll('.option[data-v]')];
      if (btn(ch, /^Bỏ qua/)) { btn(ch, /^Bỏ qua/).click(); return true; }
      if (input) { spend('questions', COST.type); input.value = ok ? answer : answer.slice(0, 2) + 'x'; btn(ch, /^Kiểm tra/).click(); return true; }
      if (tiles.length) {
        spend('questions', COST.type);
        const letters = ok ? [...answer] : [...answer].reverse();
        for (const l of letters) tiles.find((t) => !t.disabled && t.textContent === l)?.click();
        btn(ch, /^Kiểm tra/)?.click();
        return true;
      }
      if (options.length) {
        spend('questions', COST.pick);
        const right = options.find((o) => o.dataset.v === answer), wrong = options.filter((o) => o !== right);
        if (!ok && rnd() < 0.35 && btn(ch, /Chưa nhớ/)) { inc('bấm “Chưa nhớ”'); btn(ch, /Chưa nhớ/).click(); } else (ok ? right : any(wrong) ?? right).click();
        return true;
      }
      return false;
    }

    // a word card
    const together = m.querySelectorAll('.learn.together .met-row').length;
    if (together) { inc('màn gộp từ mới'); inc('từ trong màn gộp', together); spend('cards', 3 + 4 * together); btn(m, /^Mình nhớ rồi/).click(); return true; }
    if (m.querySelector('.learn')) { inc('thẻ'); spend('cards', COST.card); btn(m, /^Mình nhớ rồi/).click(); return true; }

    // quest steps that are games of their own
    const miss = () => { if (m.dataset.missed) return false; m.dataset.missed = '1'; return !lucky(q.level); };
    if (step?.type === 'dialogue' && m.querySelector('.choice')) {
      spend('talk', COST.pick);
      const all = [...m.querySelectorAll('.choice .option:not(:disabled)')];
      if (!all.length) return false;
      const right = all.find((b) => b.querySelector('span').textContent === step.choices[step.answer ?? 0].en);
      if (!right) return false; // answered, closing by itself
      const wrong = all.filter((b) => b !== right);
      if (miss() && wrong.length) { inc('thoại chọn sai'); any(wrong).click(); } else { inc('thoại chọn đúng'); right.click(); await sleep(1300); }
      return true;
    }
    if (step?.type === 'build' && m.querySelector('.rack') && !btn(m, /^Hoàn thành/)) {
      spend('tasks', COST.type * 2);
      [...m.querySelectorAll('.slots .tile')].forEach((t) => t.click());
      const words = step.answer.split(' '), order = miss() ? [...words].reverse() : words;
      if (order !== words) inc('ghép câu sai');
      for (const w of order) [...m.querySelectorAll('.rack .tile')].find((t) => !t.disabled && t.textContent === w)?.click();
      btn(m, /^Kiểm tra/)?.click();
      return true;
    }
    if (step?.type === 'serve' && m.querySelector('.menu') && !btn(m, /^Hoàn thành/)) {
      spend('tasks', COST.type * 2);
      const i = +(m.textContent.match(/Khách (\d+)\//)?.[1] ?? 1) - 1, bad = miss();
      if (bad) inc('phục vụ sai');
      for (let k = 0; k < 30 && m.querySelector('.tray .tile'); k++) m.querySelector('.tray .tile').click();
      const items = bad ? step.orders[i].items.slice(0, -1) : step.orders[i].items;
      for (const it of items) for (let k = 0; k < it.qty; k++) m.querySelector(`.dish[aria-label="Món ${g.WORDS.find((w) => w.id === it.word).icon}"]`)?.click();
      if (!items.length) m.querySelector('.dish').click();
      btn(m, /^Đưa món/).click();
      return true;
    }
    if (step?.type === 'sequence' && m.querySelector('.ordered') && !btn(m, /^Hoàn thành/)) {
      spend('tasks', COST.pick);
      const at = m.querySelectorAll('.ordered li').length, all = [...m.querySelectorAll('.answers .option:not(:disabled)')];
      const right = all.find((b) => b.textContent === step.steps[at].en);
      if (rnd() > chance(q.level) && all.length > 1) { inc('sắp xếp sai'); any(all.filter((b) => b !== right)).click(); } else right.click();
      return true;
    }
    if (step?.type === 'mystery' && m.querySelector('.clues') && !btn(m, /^Hoàn thành/)) {
      spend('tasks', COST.line * step.clues.length + COST.pick);
      const all = [...m.querySelectorAll('.answers .option:not(:disabled)')], right = all.find((b) => b.textContent === step.options[step.answer].en);
      if (miss() && all.length > 1) { inc('phá án sai'); any(all.filter((b) => b !== right)).click(); } else right.click();
      return true;
    }
    const picks = [...m.querySelectorAll('.frame select:not(:disabled)')];
    if (picks.length) {
      spend('tasks', COST.type * 2);
      if (m.querySelector('.model:not([hidden])')) inc('bước viết có sẵn câu mẫu');
      const bad = miss() && !m.querySelector('.model:not([hidden])');
      if (bad) inc('bước viết sai');
      picks.forEach((p, k) => { const vals = [...p.options].map((o) => o.value).filter(Boolean); p.value = bad && k === 0 ? vals.find((v) => v.startsWith('*')) ?? vals[0] : vals.find((v) => !v.startsWith('*')); });
      btn(m, /^Kiểm tra/).click();
      return true;
    }

    // a sign on the island
    const fixes = [...m.querySelectorAll('.sign-fix')];
    if (fixes.length && !btn(m, /^(Xong|Tiếp →)/)) {
      spend('tasks', COST.pick + COST.look);
      const sign = g.POSTS.find((p) => p.sign.wrong === m.querySelector('.sign-board').textContent).sign;
      const right = fixes.find((b) => b.textContent === sign.options[sign.answer]);
      const ok = lucky(sign.level);
      inc(ok ? 'biển sửa đúng' : 'biển sửa sai');
      (ok ? right : any(fixes.filter((b) => b !== right))).click();
      return true;
    }

    // someone on the island: take a quest if one is offered
    const offers = [...m.querySelectorAll('.option.quest:not(:disabled)')].filter((b) => /^[❗❔]/.test(b.textContent));
    if (offers.length) { inc('nhận nhiệm vụ'); spend('talk', COST.look); offers[0].click(); return true; }

    // anything that only wants to be read
    const on = btn(m, /^(Bắt đầu →|Tiếp →|Tiếp tục →|Hoàn thành →|Tuyệt|Xong|Lên đảo →|Tiếp tục điều tra →|Ở lại đảo →|Để sau|Đã nhớ →)/);
    if (on) { spend(step?.type === 'dialogue' ? 'talk' : 'other', COST.line); on.click(); return true; }
    const option = [...m.querySelectorAll('.answers .option:not(:disabled)')];
    if (option.length) { spend('other', COST.pick); inc('chọn bừa ở màn lạ'); any(option).click(); return true; }
    unknown[title] = (unknown[title] ?? 0) + 1;
    spend('other', COST.look);
    const x = m.querySelector('.x');
    if (x) { x.click(); return true; }
    return false;
  }

  /** nothing open: decide where to go */
  async function island() {
    const text = tracker()?.textContent ?? '';
    if (g.busy()) return true;
    stand('other', 2);
    if (g.busy() || top()) return true;
    if (g.activity()?.asks) {
      const asks = g.activity().asks();
      if (!asks) return true;
      if (asks.stone === -1) { btn(tracker(), /^Tiếp tục →/)?.click(); stand('outside', COST.look); return true; }
      if (asks.word) {
        const word = g.WORDS.find((w) => w.id === asks.word);
        const ok = rnd() < Math.min(0.95, chance(word.level) + 0.15);
        const others = g.world.wordPositions().filter((w) => w.id !== asks.word && w.zone === word.zone).sort((a, b) => dist(a.x, a.z) - dist(b.x, b.z)).slice(0, 4);
        const chosen = ok || !others.length ? asks.word : any(others).id;
        const p = g.world.wordPositions().find((w) => w.id === chosen);
        if (!go(p.x, p.z, 0.8)) return true;
        inc(ok ? 'nhờ tìm vật: đúng' : 'nhờ tìm vật: sai');
        stand('outside', COST.look);
        if (g.busy() || top()) return true;
        await press();
        return true;
      }
      const q = quest(), ok = lucky(q?.level ?? 'A1');
      const laid = g.world.answerPositions();
      if (!laid.length) return false;
      const wrong = laid.filter((a) => a.i !== asks.stone);
      const a = ok || !wrong.length ? laid.find((x) => x.i === asks.stone) : any(wrong);
      stand('outside', COST.pick);
      if (g.busy() || top()) return true;
      if (!go(a.x, a.z, 0)) return true;
      inc(ok ? 'đáp án mặt đất: đúng' : 'đáp án mặt đất: sai');
      for (let k = 0; k < 40 && g.world.answerPositions().length === laid.length; k++) await sleep(50);
      return true;
    }
    if (g.activity()) {
      if (/Gặp \d vật/.test(text)) {
        // walking up to each hopping thing to meet it: no panel, the time is the walk and a look
        const ready = btn(tracker(), /^Sẵn sàng/);
        if (ready) { ready.click(); inc('lượt gặp ngoài đảo'); return true; }
        const next = [...g.world.calling].find((id) => !greeted.has(id));
        if (!next) { btn(tracker(), /^Thôi/)?.click(); return true; }
        const p = g.world.wordPositions().find((w) => w.id === next);
        if (!go(p.x, p.z, 0.8)) return true;
        greeted.add(next);
        if (/Gặp vật này/.test(await press())) { inc('vật gặp ngoài đảo'); spend('cards', 4); }
        return true;
      }
      if (/Gọi đúng tên/.test(text)) {
        const said = window.__said.at(-1), family = [...g.world.calling].filter((id) => !g.save.awakened.includes(id));
        const target = g.WORDS.find((w) => w.en === said && family.includes(w.id)) ?? g.WORDS.find((w) => w.id === family[0]);
        if (!target) { btn(tracker(), /^Thôi/)?.click(); return true; }
        // straight after the card the word is fresher than the player's usual rate
        const ok = rnd() < Math.min(0.95, chance(target.level) + 0.15) || family.length === 1;
        inc(ok ? 'gọi tên: đúng' : 'gọi tên: sai');
        const id = ok ? target.id : any(family.filter((f) => f !== target.id));
        const p = g.world.wordPositions().find((w) => w.id === id);
        go(p.x, p.z, 0.8);
        await press();
        await sleep(200);
        if (!g.activity()) { inc('lượt ngoài đảo xong'); }
        return true;
      }
      inc('việc bất chợt bỏ qua');
      btn(tracker(), /^(Thôi|Bỏ ca)/)?.click();
      return true;
    }
    if (g.hunt()) {
      const h = g.hunt(), word = g.WORDS.find((w) => w.id === h.queue[0]);
      const ok = lucky(word.level);
      inc(ok ? 'tìm tên bị giấu: đúng' : 'tìm tên bị giấu: sai');
      const others = g.world.wordPositions().filter((w) => w.awake && w.id !== word.id && w.zone === word.zone);
      const chosen = ok || !others.length ? word.id : any(others).id;
      const p = g.world.wordPositions().find((w) => w.id === chosen);
      go(p.x, p.z, 0.8);
      await press();
      return true;
    }
    const q = quest();
    if (q) {
      const step = q.steps[g.save.quest.step];
      if (step?.type === 'find') {
        const key = `${q.id}:${g.save.quest.step}`;
        // the walk is counted once, however long the game takes to notice the arrival
        if (key !== lastFind) { inc('đi tìm chỗ'); stand('other', COST.line); if (go(...g.SPOT_POS[step.spot], 0.5, 5.5)) lastFind = key; }
        await sleep(400);
        clock -= 2;
        spent.other -= 2;
        return true;
      }
      const on = btn(tracker(), /^Tiếp tục/);
      if (on) { on.click(); return true; }
    }
    // a broken sign close by is hard to walk past
    const sign = g.world.signPositions().filter((s) => !s.fixed && dist(s.x, s.z) < 14 && !tried.has(s.id))[0];
    if (sign && rnd() < cfg.curious) {
      tried.add(sign.id);
      go(sign.x, sign.z, 0.9);
      if (/Sửa biển/.test(await press())) inc('ghé biển hiệu');
      return true;
    }
    if (/cần bạn/.test(text) && g.world.target) {
      const [x, z] = g.world.target;
      go(x, z, 1.4);
      const label = await press();
      if (interrupted) return true;
      if (!/Nói chuyện/.test(label)) {
        inc('tới nơi mà không thấy nút nói chuyện');
        if (timeline.filter((t) => t.includes('không nói chuyện được')).length < 3) mark(`không nói chuyện được: nút “${label}”, gần nhất ${JSON.stringify(g.world.near())}, người gần nhất cách ${Math.min(...g.world.npcPositions().map((n) => dist(n.x, n.z))).toFixed(1)}`);
        go(x, z, 0.6);
        await press();
      }
      return true;
    }
    // told there is nothing left at their level: such a player stops looking for quests
    if (/hết việc đúng mức/.test(text)) { inc('lần thấy “hết việc đúng mức”'); }
    // otherwise: the nearest grey thing in an open zone
    const grey = g.world.wordPositions().filter((w) => !w.awake && g.world.unlocked.has(w.zone)).sort((a, b) => dist(a.x, a.z) - dist(b.x, b.z))[0];
    if (grey) {
      go(grey.x, grey.z, 0.8);
      const label = await press();
      if (/Đánh thức/.test(label)) { inc('lượt đánh thức'); rounds.push(clock); }
      return true;
    }
    return false;
  }

  const tried = new Set(), rounds = [], greeted = new Set();
  let lastFind = '';
  let idle = 0, still = 0, lastClock = 0, stalled = null;
  mark('lên đảo');
  for (let n = 0; n < 6000 && clock < cfg.minutes * 60 && idle < 40; n++) {
    notice();
    const m = top();
    const moved = m ? await panel(m) : await island();
    idle = moved ? 0 : idle + 1;
    // busy without getting anywhere: say where, and stop, rather than go round until the run is killed
    if (clock > lastClock) { lastClock = clock; still = 0; } else if (++still > 250) {
      stalled = JSON.stringify({ tracker: tracker()?.textContent.slice(0, 160), panel: top()?.textContent.slice(0, 200) ?? null, asks: g.activity()?.asks?.() ?? null, activity: !!g.activity(), hunt: g.hunt(), busy: g.busy(), frozen: g.world.frozen, near: g.world.near(), quest: g.save.quest, laid: g.world.answerPositions().length });
      mark('ĐỨNG IM: ' + stalled);
      break;
    }
    await sleep(m ? 25 : 60);
  }
  notice();
  mark(idle >= 40 ? 'hết việc để làm' : 'hết giờ');
  document.querySelectorAll('.overlay .x').forEach((b) => b.click());
  btn(tracker(), /^(Thôi|Bỏ ca)/)?.click();
  const island30 = { minutes: Math.round(clock / 60), spent: { ...spent } };

  // ---------- after the half hour: six of the daily games, each played once at the player's own rate of mistakes ----------
  const games = [];
  if (cfg.games) {
    // the half hour is over: a wisp in the middle of a game would only mix up the count
    g.world.onWisp = () => {};
    const [tactC, gateG, lampG, daily, util, prof, storeG, momoG, journalG] = await Promise.all(['content/tact', 'game/gate', 'game/lamp', 'game/daily', 'core/util', 'learning/proficiency', 'game/store', 'game/momo', 'game/journal'].map((p) => import(`/src/${p}.ts`)));
    const day = util.dayKey();
    const lvNow = () => prof.levelIndex(g.level());
    const enter = (input) => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    const over = () => !!btn(top() ?? document.body, /^Trò khác/);
    /** each returns true when it did something; `st` is the game's own scratch state */
    const PLAY = {
      'Nói sao cho phải': (m, st) => {
        const offer = m.querySelector('.mic-offer');
        if (offer) return btn(offer, /^Để sau/).click(), true;
        const on = btn(m, /^(Bắt chuyện →|Tiếp tục →)/);
        if (on) return on.click(), true;
        const options = [...m.querySelectorAll('.answers .option:not(:disabled)')];
        if (!options.length) return false;
        const turn = tactC.SCENES.flatMap((s) => s.turns.map((t) => ({ s, t }))).find(({ t }) => t.replies.some((r) => r.text === options[0].textContent));
        const ok = lucky(turn.s.level);
        st.total++; if (ok) st.right++;
        const want = ok ? turn.t.replies.find((r) => r.mood === 2) : any(turn.t.replies.filter((r) => r.mood !== 2));
        spend('questions', COST.pick + COST.line);
        options.find((o) => o.textContent === want.text).click();
        return true;
      },
      'Trạm gác bến phà': (m, st) => {
        const on = btn(m, /^(Ra cổng →|Tiếp tục →)/);
        if (on) { if (/Tiếp tục/.test(on.textContent)) st.n++; st.tried = 0; return on.click(), true; }
        const cards = [...m.querySelectorAll('.card')], open = btn(m, /^Mở cổng/);
        if (!open || cards.length !== 6) return false;
        const round = gateG.makeGate(`gate:${day}:${st.n}`, Math.min(4, lvNow()));
        const ok = st.tried ? rnd() < 0.7 : lucky(['PreA1', 'A1', 'A2', 'B1', 'B2'][Math.min(4, lvNow())]);
        if (!st.tried) { st.total++; if (ok) st.right++; }
        st.tried++;
        const flip = Math.floor(rnd() * 6);
        const want = round.answer.map((a, i) => (ok || i !== flip ? a : !a));
        cards.forEach((card, i) => { if ((card.getAttribute('aria-pressed') === 'true') !== want[i]) card.click(); });
        spend('questions', COST.type * 2);
        btn(m, /^Mở cổng/).click();
        return true;
      },
      'Đèn thời gian': (m, st) => {
        const on = btn(m, /^(Cầm đèn →|Tiếp tục →)/);
        if (on) { if (/Tiếp tục/.test(on.textContent)) st.n++; st.tried = 0; return on.click(), true; }
        const slider = m.querySelector('.lamp-slider'), light = btn(m, /Thắp đèn/);
        if (!slider || !light) return false;
        const round = lampG.makeLamp(`lamp:${day}:${st.n}`, lampG.bandOf(lvNow()));
        const ok = st.tried ? rnd() < 0.7 : lucky(['A1', 'A2', 'B1', 'B2'][lampG.bandOf(lvNow())]);
        if (!st.tried) { st.total++; if (ok) st.right++; }
        st.tried++;
        slider.value = String(ok ? round.ok[0] : (round.ok[0] + 5) % 24);
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        spend('questions', COST.type * 2);
        light.click();
        return true;
      },
      'Ghép câu': (m, st) => {
        const on = btn(m, /^Tiếp$/);
        if (on) return (st.tried = 0), on.click(), true;
        const chips = () => [...m.querySelectorAll('.row.chips button:not(:disabled)')];
        const vi = m.querySelector('.modal-body > .vi')?.textContent.trim();
        const word = g.WORDS.find((w) => w.exVi === vi);
        if (!word || !chips().length) return false;
        const ok = st.tried ? true : lucky(word.level);
        if (!st.tried) { st.total++; if (ok) st.right++; }
        st.tried = (st.tried ?? 0) + 1;
        spend('questions', COST.type * 2);
        [...m.querySelectorAll('.built button')].forEach((b) => b.click());
        if (ok) for (const piece of daily.loosePieces(word.ex, g.WORDS)) chips().find((b) => b.textContent === piece)?.click();
        else for (let k = 0; k < 30 && chips().length; k++) chips()[0].click();
        return true;
      },
      'Nghe rồi gõ': (m, st) => {
        const on = btn(m, /^Tiếp$/);
        if (on) return (st.tried = 0), on.click(), true;
        const input = m.querySelector('input[type=text]:not(:disabled)');
        if (!input) return false;
        const said = window.__said.at(-1) ?? '', word = g.WORDS.find((w) => said.includes(w.en));
        const ok = st.tried ? true : lucky(word?.level ?? 'A1');
        if (!st.tried) { st.total++; if (ok) st.right++; }
        st.tried = (st.tried ?? 0) + 1;
        spend('questions', COST.type * 2);
        input.value = ok ? said : said.split(' ').slice(1).join(' ') || 'x';
        enter(input);
        return true;
      },
      'Chữ bí mật': (m, st) => {
        const input = m.querySelector('input:not(:disabled)');
        if (!input) return false;
        const answer = g.WORDS.find((w) => w.id === g.save.games.rounds.secret?.[0])?.en;
        if (!answer) return false;
        // a strong player needs fewer guesses; nobody is given the word for free
        st.left ??= 1 + Math.round((1 - chance('A1')) * 5);
        if (!st.total) st.total = 1;
        const others = g.WORDS.filter((w) => /^[a-z]+$/.test(w.en) && w.en.length === answer.length && w.en !== answer);
        const guess = st.left-- > 0 && others.length ? any(others).en : answer;
        if (guess === answer) st.right = 1;
        st.guesses = (st.guesses ?? 0) + 1;
        spend('questions', COST.type * 2);
        input.value = guess;
        enter(input);
        return true;
      },
    };
    Object.assign(PLAY, {
      'Lật cặp': async (m, st) => {
        const cards = [...m.querySelectorAll('.card')];
        if (cards.length !== 12 || cards.every((c) => c.disabled)) return false;
        st.seen ??= new Map();
        const text = (i) => cards[i].textContent.trim();
        const partner = (t) => { const w = g.WORDS.find((x) => x.en === t || x.vi === t); return w ? (w.en === t ? w.vi : w.en) : null; };
        const open = (i) => { cards[i].click(); };
        // a card seen is remembered only as well as this player remembers anything
        const note = (i, t) => { if (rnd() < 0.35 + cfg.acc * 0.6) st.seen.set(i, t); };
        const free = cards.map((c, i) => i).filter((i) => !cards[i].classList.contains('solved'));
        for (const i of [...st.seen.keys()]) if (!free.includes(i)) st.seen.delete(i);
        let pair = null;
        for (const [i, t] of st.seen) { const j = [...st.seen].find(([k, u]) => k !== i && u === partner(t)); if (j) { pair = [i, j[0]]; break; } }
        spend('questions', COST.pick);
        st.total++;
        if (pair) { open(pair[0]); await sleep(40); [...m.querySelectorAll('.card')][pair[1]].click(); st.right++; await sleep(150); return true; }
        const unseen = free.filter((i) => !st.seen.has(i));
        const a = unseen.length ? any(unseen) : any(free);
        open(a);
        await sleep(40);
        const ta = [...m.querySelectorAll('.card')][a].textContent.trim();
        const known = [...st.seen].find(([k, u]) => k !== a && u === partner(ta));
        const rest = free.filter((i) => i !== a);
        const b = known ? known[0] : any(rest.filter((i) => !st.seen.has(i)).length ? rest.filter((i) => !st.seen.has(i)) : rest);
        [...m.querySelectorAll('.card')][b].click();
        await sleep(40);
        const tb = [...m.querySelectorAll('.card')][b]?.textContent.trim();
        if (tb === partner(ta)) st.right++; else { note(a, ta); note(b, tb); }
        await sleep(1000);
        return true;
      },
      'Bốn giỏ': async (m, st) => {
        const cards = [...m.querySelectorAll('.cards.four .card')];
        if (!cards.length) return false;
        const word = (c) => c.firstChild.textContent.trim();
        const onBoard = cards.map(word);
        const puzzle = daily.GROUP_PUZZLES?.find((p) => p.groups.every((gr) => gr.words.every((w) => onBoard.includes(w)) || gr.words.every((w) => !onBoard.includes(w))) && p.groups.some((gr) => onBoard.includes(gr.words[0])))
          ?? (await import('/src/content/daily.ts')).GROUP_PUZZLES.find((p) => p.groups.some((gr) => gr.words.every((w) => onBoard.includes(w))) && onBoard.every((w) => p.groups.some((gr) => gr.words.includes(w))));
        if (!puzzle) return false;
        const left = puzzle.groups.filter((gr) => onBoard.includes(gr.words[0]));
        const ok = left.length === 1 || lucky(puzzle.level);
        st.total++; if (ok) st.right++;
        const pick = ok ? left[0].words : [...left[0].words.slice(0, 3), left[1].words[0]];
        spend('questions', COST.type * 2);
        cards.filter((c) => c.getAttribute('aria-pressed') === 'true').forEach((c) => c.click());
        for (const w of pick) [...m.querySelectorAll('.cards.four .card')].find((c) => word(c) === w)?.click();
        await sleep(120);
        return true;
      },
      'Kho của Rosa': (m, st) => {
        const on = btn(m, /^(Vào kho →|Tiếp tục →)/);
        if (on) { if (/Tiếp tục/.test(on.textContent)) st.n++; return on.click(), true; }
        const band = Math.min(2, Math.max(0, lvNow() - 1));
        st.rounds ??= [0, 1, 2].map((i) => storeG.makeStore(`store:${day}:${i}`, band));
        st.asks ??= st.rounds.flatMap((r) => r.requests.map((q) => q.want));
        st.orders ??= storeG.makeOrders(st.rounds[2], band, `orders:${day}`, 3);
        const level = ['A1', 'A2', 'B1'][band];
        if (st.n < st.asks.length) {
          const want = st.asks[st.n], anyBtn = btn(m, /Cái nào cũng được/);
          if (!anyBtn) return false;
          const ok = lucky(level);
          st.total++; if (ok) st.right++;
          spend('questions', COST.type);
          const cards = [...m.querySelectorAll('.card:not(:disabled)')];
          const give = () => btn(m, /^Đưa/)?.click();
          if (want.any ? ok : !ok) return anyBtn.click(), true;
          if (want.any) { cards[0]?.click(); give(); return true; }
          for (const id of want.exact) cards.find((c) => (id.includes(' ') ? c.textContent.includes(id) : new RegExp(` ${id}$`).test(c.textContent.trim())))?.click();
          give();
          return true;
        }
        const o = st.orders[st.n - st.asks.length];
        if (!o) return false;
        const right = o.choices.find((d) => storeG.says(st.rounds[2], o, d)), wrong = o.choices.filter((d) => d !== right);
        const ok = lucky(level) || !wrong.length;
        st.total++; if (ok) st.right++;
        spend('questions', COST.pick);
        const text = storeG.noun(ok ? right : any(wrong), o.kind);
        const b = [...m.querySelectorAll('button')].find((x) => !x.disabled && x.textContent.trim() === text);
        if (!b) return false;
        b.click();
        return true;
      },
      'Momo làm theo lời': (m, st) => {
        const on = btn(m, /^(Gọi Momo →|Tiếp tục →)/);
        if (on) { if (/Tiếp tục/.test(on.textContent)) { st.n++; st.tried = 0; } return on.click(), true; }
        const typing = btn(m, /^⌨️ Tự gõ/);
        if (typing) return typing.click(), true;
        const input = m.querySelector('input:not(:disabled)');
        if (!input) return false;
        const lv = lvNow(), line = momoG.model(momoG.makeTask(`momo:${day}:${st.n}`, lv <= 1 ? 0 : lv === 2 ? 1 : 2));
        const ok = st.tried ? true : lucky(['A1', 'A2', 'B1'][lv <= 1 ? 0 : lv === 2 ? 1 : 2]);
        if (!st.tried) { st.total++; if (ok) st.right++; }
        st.tried++;
        spend('questions', COST.type * 2);
        // a weaker sentence: the last words left off, which Momo cannot follow or follows only in part
        input.value = ok ? line : line.split(' ').slice(0, -2).join(' ');
        enter(input);
        return true;
      },
      'Một câu cho hôm nay': (m, st) => {
        const typing = btn(m, /Tự gõ/);
        if (typing) return typing.click(), true;
        const input = m.querySelector('input:not(:disabled)'), send = btn(m, /^Ghi vào nhật ký/);
        if (!input || !send) return false;
        const sample = journalG.todaysQuestion(day, lvNow(), g.save.journal).sample;
        const ok = st.tried ? true : lucky(LV[Math.max(1, Math.min(lvNow(), 4))]);
        if (!st.tried) { st.total++; if (ok) st.right++; }
        st.tried++;
        spend('questions', COST.type * 3);
        input.value = ok ? sample : sample.split(' ').slice(2).join(' ');
        send.click();
        return true;
      },
    });
    const [messengerG, lostG, lostUi, lostC, mysteryG, mysteryUi, layout] = await Promise.all(['game/messenger', 'game/lost', 'ui/lost', 'content/lost', 'game/mystery', 'ui/mystery', 'world/layout'].map((p) => import(`/src/${p}.ts`)));
    const people = g.world.npcs.map((o) => o.npc);
    const meet = async (id) => { const n = g.world.npcPositions().find((x) => x.id === id); go(n.x, n.z, 1.4); return press(); };
    const toSpot = (s) => go(...g.SPOT_POS[s], 0.5, 5.5);
    Object.assign(PLAY, {
      'Tháp Sương': async (m, st) => {
        if (!m) return false;
        if (btn(m, /^Leo lại/)) { st.done = true; st.note = `leo tới tầng ${g.save.tower.best}`; return true; }
        const on = btn(m, /^Leo thôi/);
        if (on) return on.click(), true;
        if (m.querySelector('.challenge')) return panel(m);
        if (/Chiếu nghỉ/.test(m.textContent) && m.querySelector('.option')) return m.querySelector('.option').click(), true;
        const doors = [...m.querySelectorAll('.door')];
        if (doors.length) { spend('other', COST.look); (cfg.careful ? doors[0] : any(doors)).click(); return true; }
        const next = btn(m, /^(Tiếp tục →|Tiếp →)/);
        if (next) return next.click(), true;
        return false;
      },
      'Người đưa lời': async (m, st) => {
        st.list ??= messengerG.todaysMessages(day, lvNow(), new Set(people.filter((n) => { const z = layout.zoneAt(...g.SPOT_POS[n.spot]); return !z || g.world.unlocked.has(z); }).map((n) => n.id)));
        st.i ??= 0;
        const x = st.list[st.i];
        if (m) {
          if (btn(m, /^Tuyệt/)) { btn(m, /^Tuyệt/).click(); st.done = true; return true; }
          if (btn(m, /^Đã nhớ/)) { spend('talk', COST.line * 2); btn(m, /^Đã nhớ/).click(); st.told = true; return true; }
          if (btn(m, /^Tiếp tục →/)) { btn(m, /^Tiếp tục →/).click(); st.i++; st.told = false; st.tried = 0; return true; }
          const input = m.querySelector('input[type=text]:not(:disabled)'), chips = () => [...m.querySelectorAll('.row.chips button:not(:disabled)')];
          if (!x || (!input && !chips().length)) return false;
          const ok = st.tried ? true : lucky(x.level);
          if (!st.tried) { st.total++; if (ok) st.right++; }
          st.tried++;
          spend('questions', COST.type * 2);
          if (input) { input.value = ok ? x.told : x.said; enter(input); return true; }
          [...m.querySelectorAll('.built button')].forEach((b) => b.click());
          if (ok) for (const piece of daily.loosePieces(x.told, g.WORDS)) chips().find((b) => b.textContent === piece)?.click();
          else for (let k = 0; k < 30 && chips().length; k++) chips()[chips().length - 1].click();
          return true;
        }
        if (!x) return false;
        await meet(st.told ? x.to : x.from);
        return true;
      },
      'Lạc trong Sương': async (m, st) => {
        st.lost ??= lostG.makeLost(day, lvNow(), lostUi.lostSpots({ save: g.save }));
        const name = (s) => lostC.LOST_PLACES[s].name, level = lvNow() >= 3 ? 'B1' : 'A1';
        if (m) {
          if (btn(m, /^Tuyệt/)) { btn(m, /^Tuyệt/).click(); st.done = true; return true; }
          const ways = [...m.querySelectorAll('.option:not(:disabled)')].filter((b) => /^Follow me/.test(b.textContent));
          if (ways.length) {
            const ok = st.asked ? true : lucky(level);
            if (!st.asked) { st.total++; if (ok) st.right++; }
            st.asked = true;
            spend('questions', COST.pick + COST.line);
            const right = ways.find((b) => b.textContent === `Follow me. We are going to ${name(st.lost.home)}.`);
            (ok ? right : any(ways.filter((b) => b !== right))).click();
            return true;
          }
          spend('talk', COST.line * 3);
          m.querySelector('.x')?.click();
          return true;
        }
        const t = tracker();
        if (btn(t, /Gọi ở đây/)) {
          const ok = st.called ? true : lucky(level);
          if (!st.called) { st.total++; if (ok) st.right++; }
          st.called = true;
          toSpot(ok ? st.lost.at : st.lost.home);
          await sleep(250);
          btn(tracker(), /Gọi ở đây/)?.click();
          return true;
        }
        if (btn(t, /Trả lời/)) return btn(t, /Trả lời/).click(), true;
        if (/Dẫn/.test(t.textContent)) { toSpot(st.lost.home); await sleep(400); return true; }
        return false;
      },
      'Vụ mất đồ': async (m, st) => {
        const lv = lvNow();
        st.kase ??= mysteryG.makeCase(day, lv, mysteryUi.neighbours({ save: g.save, npcs: people }));
        const k = st.kase, nameOf = (id) => people.find((n) => n.id === id).name;
        st.plan ??= ['n_pip', ...k.suspects.slice(0, 2).map((s) => s.id), ...new Set(k.clues.map((c) => c.from).filter((id) => id !== 'n_pip' && !k.suspects.slice(0, 2).some((s) => s.id === id))), 'n_pip'];
        st.at ??= 0;
        if (m) {
          if (btn(m, /^Tuyệt/)) { btn(m, /^Tuyệt/).click(); st.done = true; return true; }
          const rows = [...m.querySelectorAll('.row.chips')];
          const who = st.plan[st.at];
          // the last visit to Pip: name the culprit
          if (who === 'n_pip' && st.at === st.plan.length - 1) {
            const names = [...m.querySelectorAll('.row.chips button:not(:disabled)')];
            if (!names.length) { st.at = 1; m.querySelector('.x')?.click(); return true; }
            const ok = st.accused ? true : lucky(LV[Math.max(1, Math.min(lv, 3))]);
            if (!st.accused) { st.total++; if (ok) st.right++; }
            st.accused = true;
            spend('questions', COST.pick + COST.line * k.clues.length);
            (ok ? names.find((b) => b.textContent === nameOf(k.culprit)) : any(names.filter((b) => b.textContent !== nameOf(k.culprit))) ?? names[0]).click();
            return true;
          }
          // a suspect: ask where they were, building the question from A2 up
          if (k.suspects.some((s) => s.id === who) && rows.length && !st.askedHere) {
            if (rows.length === 1) { rows[0].querySelector('button').click(); spend('talk', COST.line); if (lv < 2) st.askedHere = true; return true; }
            const bank = () => [...rows.at(-1).querySelectorAll('button:not(:disabled)')];
            const question = mysteryG.questionFor('place', lv);
            const ok = st.built ? true : lucky('A2');
            if (!st.built) { st.total++; if (ok) st.right++; }
            st.built = true;
            spend('questions', COST.type * 2);
            if (ok) for (const piece of daily.loosePieces(question, g.WORDS)) bank().find((b) => b.textContent === piece)?.click();
            else for (let n = 0; n < 20 && bank().length; n++) bank()[bank().length - 1].click();
            await sleep(80);
            if (![...m.querySelectorAll('.row.chips')].at(-1)?.querySelector('button:not(:disabled)') || ok) st.askedHere = ok;
            return true;
          }
          spend('talk', COST.line * 2);
          m.querySelector('.x')?.click();
          st.at++;
          st.askedHere = false;
          st.built = false;
          return true;
        }
        if (st.at >= st.plan.length) return false;
        await meet(st.plan[st.at]);
        await sleep(150);
        return true;
      },
    });
    const [marketG, marketUi, guestG, kitchenC, kitchenUi, dailyG, jobsG] = await Promise.all(['game/market', 'ui/market', 'game/guest', 'content/kitchen', 'ui/kitchen', 'game/daily', 'game/jobs'].map((p) => import(`/src/${p}.ts`)));
    const fetchWord = async (id) => { const p = g.world.wordPositions().find((w) => w.id === id); go(p.x, p.z, 0.8); return press(); };
    const otherThing = (id) => { const w = g.WORDS.find((x) => x.id === id); return any(g.world.wordPositions().filter((p) => p.id !== id && p.zone === w.zone && g.save.awakened.includes(p.id)))?.id ?? id; };
    const settled = (m, st) => { const b = m && btn(m, /^Tuyệt/); if (b) { b.click(); st.done = true; } return !!b; };
    const lookAt = (id) => g.WORDS.find((w) => w.id === id).level;
    Object.assign(PLAY, {
      'Chợ phiên': (m, st) => {
        st.day ??= marketUi.marketToday({ words: g.WORDS, save: g.save }, day);
        const at = [...m.querySelectorAll('.hint')].findIndex((x) => x.textContent.startsWith('👉')), s = st.day.stalls[at];
        if (!s) return false;
        const ask = btn(m, /^How much/);
        if (ask) return spend('talk', COST.look), ask.click(), true;
        const cards = [...m.querySelectorAll('.card')];
        if (cards.length) {
          const icon = g.WORDS.find((w) => w.id === s.good.word).icon, key = `f${at}`;
          const ok = st[key] ? true : lucky(lookAt(s.good.word));
          if (!st[key]) { st.total++; if (ok) st.right++; }
          st[key] = 1;
          spend('questions', COST.pick);
          (ok ? cards.find((c) => c.getAttribute('aria-label') === icon) : any(cards.filter((c) => c.getAttribute('aria-label') !== icon))).click();
          return true;
        }
        const prices = [...m.querySelectorAll('button.big')];
        if (prices.length) {
          const key = `p${at}`, ok = st[key] ? true : lucky('A1');
          if (!st[key]) { st.total++; if (ok) st.right++; }
          st[key] = 1;
          spend('questions', COST.pick);
          (ok ? prices.find((b) => b.textContent === String(s.ask)) : any(prices.filter((b) => b.textContent !== String(s.ask)))).click();
          return true;
        }
        const offers = [...m.querySelectorAll('button.option')], take = btn(m, /^I will take/);
        spend('talk', COST.line);
        // the careful haggle once with a fair price; the hasty pay what is asked
        if (offers.length && (cfg.careful || !take) && !st[`o${at}`]) {
          st[`o${at}`] = 1;
          const words = marketG.inWords(s.offers[1]);
          (offers.find((b) => new RegExp(`(^|[^a-z-])${words}([^a-z-]|$)`, 'i').test(b.textContent)) ?? any(offers)).click();
          return true;
        }
        (take ?? offers[0] ?? btn(m, /^No, thank you/)).click();
        return true;
      },
      'Đài Tiếng Vọng': async (m, st) => {
        if (settled(m, st)) return true;
        if (m) return m.querySelector('.x')?.click(), true;
        const n = +(tracker().textContent.match(/\((\d+)\/\d+\)/)?.[1] ?? 0);
        const text = window.__said.findLast((t) => t.startsWith('Good morning'));
        if (!n || !text) return false;
        const line = text.split(/(?=First,|Then,|After that,|Finally,)/)[n], key = `t${n}`;
        const ok = st[key] ? true : lucky(LV[Math.min(3, Math.max(1, lvNow()))]);
        if (!st[key]) { st.total++; if (ok) st.right++; spend('talk', COST.line * 2); }
        st[key] = 1;
        let x;
        if ((x = line.match(/say hello to (.+)\./))) await meet(ok ? people.find((p) => p.name === x[1]).id : any(people.filter((p) => p.name !== x[1] && g.world.unlocked.has(layout.zoneAt(...g.SPOT_POS[p.spot])))).id);
        else if ((x = line.match(/find the (.+)\./))) { const id = g.WORDS.find((w) => w.en === x[1] && w.zone).id; await fetchWord(ok ? id : otherThing(id)); }
        else { const name = [...line.matchAll(/go to ([^.:]+)/g)].at(-1)[1]; toSpot(jobsG.PLACES.find((p) => p[1] === name)[0]); await sleep(300); }
        await sleep(150);
        return true;
      },
      'Khách chuyến phà': async (m, st) => {
        if (settled(m, st)) return true;
        const open = Object.keys(g.SPOT_POS).filter((s) => { const z = layout.zoneAt(...g.SPOT_POS[s]); return !z || g.world.unlocked.has(z); });
        st.visit ??= guestG.makeVisit(day, open);
        const v = st.visit;
        if (!m) {
          if (/^🛳️ Khách chuyến phàDẫn/.test(tracker().textContent)) { toSpot(v.choices.place.find((x) => guestG.fits(x, v.wants.place)).spot); await sleep(400); return true; }
          await meet('n_marlo');
          return true;
        }
        const chips = () => [...m.querySelectorAll('.say .chips button:not(:disabled)')];
        const cards = [...m.querySelectorAll('button.option.quest')];
        if (chips().length) {
          const o = v.choices[st.kind].find((x) => guestG.fits(x, v.wants[st.kind])), sentence = guestG.suggestion(o, lvNow()), key = `s${st.kind}`;
          const ok = st[key] ? true : lucky('A2');
          if (!st[key]) { st.total++; if (ok) st.right++; }
          st[key] = 1;
          spend('questions', COST.type * 2);
          if (ok) for (const piece of dailyG.loosePieces(sentence, g.WORDS)) chips().find((b) => b.textContent === piece)?.click();
          else for (let k = 0; k < 30 && chips().length; k++) chips().at(-1).click();
          return true;
        }
        if (cards.length) {
          const names = cards.map((b) => b.querySelector('span').textContent);
          st.kind = ['food', 'place', 'activity'].find((k) => v.choices[k].some((o) => names.includes(o.name)));
          const right = v.choices[st.kind].find((x) => guestG.fits(x, v.wants[st.kind])), key = `c${st.kind}`;
          const ok = st[key] ? true : lucky(LV[Math.min(2, Math.max(1, lvNow()))]);
          if (!st[key]) { st.total++; if (ok) st.right++; }
          st[key] = 1;
          spend('questions', COST.pick + COST.line);
          (ok ? cards[names.indexOf(right.name)] : any(cards.filter((_, i) => names[i] !== right.name))).click();
          return true;
        }
        const ask = [...m.querySelectorAll('button.option:not(:disabled)')];
        if (ask.length && (st.asked ?? 0) < 4) { st.asked = (st.asked ?? 0) + 1; spend('talk', COST.line); ask[0].click(); return true; }
        const tab = btn(m, /Gợi ý/);
        if (tab) return tab.click(), true;
        return false;
      },
      'Bếp Nana': async (m, st) => {
        if (settled(m, st)) return true;
        st.dish ??= kitchenUi.dishToday({ words: g.WORDS, save: g.save }, day);
        const d = st.dish;
        if (m) {
          const goBtn = btn(m, /^Đi lấy nguyên liệu/);
          if (goBtn) { spend('talk', COST.line * 2); goBtn.click(); return true; }
          const cards = [...m.querySelectorAll('.card')];
          if (cards.length) {
            st.pan ??= 0;
            if (st.pan >= 3) return true;
            const a = kitchenC.ACTIONS[d.actions[st.pan]], text = `${a.icon} ${a.vi}`;
            const ok = st[`k${st.pan}`] ? true : lucky('A1');
            if (!st[`k${st.pan}`]) { st.total++; if (ok) st.right++; }
            st[`k${st.pan}`] = 1;
            spend('questions', COST.pick);
            (ok ? cards.find((b) => b.textContent === text) : any(cards.filter((b) => b.textContent !== text))).click();
            if (ok) st.pan++;
            if (st.pan === 3) await sleep(1200);
            return true;
          }
          return m.querySelector('.x')?.click(), true;
        }
        const at = +(tracker().textContent.match(/\((\d+)\/\d+\)/)?.[1] ?? 0), need = d.needs[at];
        if (!need) { await meet('n_nana'); return true; }
        const key = `n${at}`, ok = st[key] ? true : lucky(lookAt(need.word));
        if (!st[key]) { st.total++; if (ok) st.right++; }
        st[key] = 1;
        await fetchWord(ok ? need.word : otherThing(need.word));
        await sleep(80);
        return true;
      },
      'Đua thuyền': async (m, st) => {
        const start = btn(m ?? document.body, /^Xuất phát/);
        if (start) { start.click(); return true; }
        const { scene } = window.__race ?? {};
        if (!scene) return false;
        if (document.querySelector('.race-stars')) {
          const r = scene.race.result();
          st.note = `${r.finished ? 'về đích' : 'hết giờ'}, ${r.stars} sao, ${Math.round(r.ms / 1000)} giây`;
          st.total = r.gates; st.right = r.right;
          btn(top(), /^Về bến/).click();
          st.done = true;
          return true;
        }
        if (!scene.running) return true;
        const r = scene.race, cam = g.world.camera, pick = (st.pick ??= new Map());
        for (let i = 0; i < 900 && !r.over; i++) {
          let goal = 0;
          const rock = r.course.find((t) => t.kind === 'rock' && t.s > r.boat.s && t.s < r.boat.s + 15);
          if (r.question && r.gateS - r.boat.s < 34) {
            const c = r.question.choices;
            if (!pick.has(r.gate)) pick.set(r.gate, lucky(r.question.word.level) ? c.findIndex((x) => x.ok) : any(c.map((x, k) => k).filter((k) => !c[k].ok)));
            goal = -10 + ((pick.get(r.gate) + 0.5) * 20) / c.length;
          } else if (rock) goal = rock.lat > 0 ? rock.lat - 5 : rock.lat + 5;
          scene.helm = { steer: Math.max(-1, Math.min(1, (goal - r.boat.lat) / 2.5)), brake: false, turbo: false };
          scene.update(1 / 30, i / 30, cam);
          clock += 1 / 30;
        }
        return true;
      },
    });
    for (const [name, step] of Object.entries(PLAY)) {
      document.querySelectorAll('.overlay .x').forEach((b) => b.click());
      await sleep(150);
      document.querySelector('.menu-btn[title="Trò chơi"]').click();
      await sleep(150);
      btn(top(), /^Xem tất cả/)?.click();
      await sleep(100);
      const entry = [...top().querySelectorAll('button.option.quest')].find((b) => b.querySelector('span').textContent.includes(name));
      if (!entry || entry.disabled) { games.push({ name, played: false, why: entry ? entry.querySelector('small').textContent : 'không có trên bảng' }); continue; }
      const st = { n: 0, tried: 0, total: 0, right: 0 }, before = { clock, reviews: g.save.daily.reviews, coins: g.save.coins };
      entry.click();
      document.querySelector('.howto .primary')?.click();
      let stuck = 0;
      // games in a panel are handed the panel; games out on the island are called with or without one
      const outdoors = ['Tháp Sương', 'Người đưa lời', 'Lạc trong Sương', 'Vụ mất đồ', 'Đài Tiếng Vọng', 'Khách chuyến phà', 'Bếp Nana', 'Đua thuyền'].includes(name);
      const tally = { right: count['câu đúng'] ?? 0, wrong: count['câu sai'] ?? 0 };
      for (let k = 0; k < 500 && !over() && !st.done && stuck < 40; k++) {
        await sleep(60);
        const m = top();
        stuck = (m || outdoors) && (await step(m, st)) ? 0 : stuck + 1;
      }
      if (name === 'Tháp Sương') { st.right = (count['câu đúng'] ?? 0) - tally.right; st.total = st.right + (count['câu sai'] ?? 0) - tally.wrong; }
      btn(tracker(), /^(Thôi|Bỏ ca)/)?.click();
      const line = top()?.querySelector('.prompt')?.textContent ?? '';
      games.push({ name, played: true, finished: over() || !!st.done, note: st.note, firstTry: `${st.right}/${st.total}`, guesses: st.guesses, recorded: g.save.daily.reviews - before.reviews, minutes: Math.round((clock - before.clock) / 6) / 10, coins: g.save.coins - before.coins, result: line.slice(0, 80), ...(over() || st.done ? {} : { stuckAt: `${top()?.querySelector('h2')?.textContent} | ${top()?.querySelector('.modal-body')?.textContent.slice(0, 160)} | buttons: ${[...(top()?.querySelectorAll('button') ?? [])].map((b) => b.textContent.trim().slice(0, 14) + (b.disabled ? '(off)' : '')).join(', ').slice(0, 200)}` }) });
    }
    document.querySelectorAll('.overlay .x').forEach((b) => b.click());
  }
  const s = g.save;
  return {
    name: cfg.name, minutes: island30.minutes, spent: Object.fromEntries(Object.entries(island30.spent).map(([k, v]) => [k, Math.round(v / 60 * 10) / 10])), games,
    end: { level: watch.level, placed: s.placed, coins: s.coins, awakened: s.awakened.length, cards: Object.keys(s.cards).length, quests: s.questsDone.length, zones: [...g.world.unlocked], signs: s.signs.length, errors: s.errors.length, activeQuest: s.quest?.id ?? null, tracker: tracker()?.textContent.slice(0, 90) },
    count: Object.fromEntries(Object.entries(count).map(([k, v]) => [k, Math.round(v)])), stuckAt, stalled, unknown, timeline,
  };
};
