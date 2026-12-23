// A simulated player for tests/playtest.mjs. Runs in the page, on the dev server, and presses the real interface.
// It is NOT a person: it knows the right answer and gets it wrong on purpose at a set rate, it never gets bored,
// and it does not read. Walking is replaced by a jump, and the distance is turned into seconds at the game's speed.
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
  const count = {}, timeline = [], unknown = {}, spent = { cards: 0, questions: 0, talk: 0, tasks: 0, walking: 0, other: 0 };
  const inc = (k, n = 1) => (count[k] = (count[k] ?? 0) + n);
  const spend = (bucket, s) => { clock += s; spent[bucket] += s; };
  const mark = (what) => timeline.push(`${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')} ${what}`);

  const top = () => [...document.querySelectorAll('.overlay')].at(-1);
  const btn = (root, re) => [...root.querySelectorAll('button')].find((b) => !b.disabled && !b.hidden && b.offsetParent !== null && re.test(b.textContent.trim()));
  const tracker = () => document.querySelector('.tracker');
  const dist = (x, z) => Math.hypot(g.world.pos.x - x, g.world.pos.z - z);
  const go = (x, z, off = 1.2) => { spend('walking', dist(x, z) / 9); inc('metres', Math.round(dist(x, z))); g.world.teleport(x + off, z + off * 0.4); };
  // the game learns where the player stands once a frame: wait for two before pressing, or the button still belongs to the last place
  const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const press = async () => { await sleep(120); await frames(); const b = document.querySelector('.interact'); if (b && !b.hidden) { b.click(); return b.textContent; } return ''; };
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
    spend('other', 2);
    if (g.activity()) {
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
    const q = quest();
    if (q) {
      const step = q.steps[g.save.quest.step];
      if (step?.type === 'find') {
        const key = `${q.id}:${g.save.quest.step}`;
        // the walk is counted once, however long the game takes to notice the arrival
        if (key !== lastFind) { lastFind = key; inc('đi tìm chỗ'); spend('other', COST.line); go(...g.SPOT_POS[step.spot], 0.5); }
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

  const tried = new Set(), rounds = [];
  let lastFind = '';
  let idle = 0;
  mark('lên đảo');
  for (let n = 0; n < 6000 && clock < cfg.minutes * 60 && idle < 40; n++) {
    notice();
    const m = top();
    const moved = m ? await panel(m) : await island();
    idle = moved ? 0 : idle + 1;
    await sleep(m ? 25 : 60);
  }
  notice();
  mark(idle >= 40 ? 'hết việc để làm' : 'hết giờ');
  document.querySelectorAll('.overlay .x').forEach((b) => b.click());
  const s = g.save;
  return {
    name: cfg.name, minutes: Math.round(clock / 60), spent: Object.fromEntries(Object.entries(spent).map(([k, v]) => [k, Math.round(v / 60 * 10) / 10])),
    end: { level: watch.level, placed: s.placed, coins: s.coins, awakened: s.awakened.length, cards: Object.keys(s.cards).length, quests: s.questsDone.length, zones: [...g.world.unlocked], signs: s.signs.length, errors: s.errors.length, activeQuest: s.quest?.id ?? null, tracker: tracker()?.textContent.slice(0, 90) },
    count, unknown, timeline,
  };
};
