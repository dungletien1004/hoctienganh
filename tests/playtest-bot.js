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
    spend('other', 2);
    if (g.activity()) {
      if (/Gặp \d vật/.test(text)) {
        // walking up to each hopping thing to meet it: no panel, the time is the walk and a look
        const ready = btn(tracker(), /^Sẵn sàng/);
        if (ready) { ready.click(); inc('lượt gặp ngoài đảo'); return true; }
        const next = [...g.world.calling].find((id) => !greeted.has(id));
        if (!next) { btn(tracker(), /^Thôi/)?.click(); return true; }
        greeted.add(next);
        const p = g.world.wordPositions().find((w) => w.id === next);
        go(p.x, p.z, 0.8);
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

  const tried = new Set(), rounds = [], greeted = new Set();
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
  btn(tracker(), /^(Thôi|Bỏ ca)/)?.click();
  const island30 = { minutes: Math.round(clock / 60), spent: { ...spent } };

  // ---------- after the half hour: six of the daily games, each played once at the player's own rate of mistakes ----------
  const games = [];
  if (cfg.games) {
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
      let stuck = 0;
      for (let k = 0; k < 400 && !over() && stuck < 40; k++) {
        await sleep(60);
        const m = top();
        stuck = m && (await step(m, st)) ? 0 : stuck + 1;
      }
      const line = top()?.querySelector('.prompt')?.textContent ?? '';
      games.push({ name, played: true, finished: over(), firstTry: `${st.right}/${st.total}`, guesses: st.guesses, recorded: g.save.daily.reviews - before.reviews, minutes: Math.round((clock - before.clock) / 6) / 10, coins: g.save.coins - before.coins, result: line.slice(0, 80), ...(over() ? {} : { stuckAt: `${top()?.querySelector('h2')?.textContent} | ${top()?.querySelector('.modal-body')?.textContent.slice(0, 160)} | buttons: ${[...(top()?.querySelectorAll('button') ?? [])].map((b) => b.textContent.trim().slice(0, 14) + (b.disabled ? '(off)' : '')).join(', ').slice(0, 200)}` }) });
    }
    document.querySelectorAll('.overlay .x').forEach((b) => b.click());
  }
  const s = g.save;
  return {
    name: cfg.name, minutes: island30.minutes, spent: Object.fromEntries(Object.entries(island30.spent).map(([k, v]) => [k, Math.round(v / 60 * 10) / 10])), games,
    end: { level: watch.level, placed: s.placed, coins: s.coins, awakened: s.awakened.length, cards: Object.keys(s.cards).length, quests: s.questsDone.length, zones: [...g.world.unlocked], signs: s.signs.length, errors: s.errors.length, activeQuest: s.quest?.id ?? null, tracker: tracker()?.textContent.slice(0, 90) },
    count, unknown, timeline,
  };
};
