// Dev-only smoke test: paste into the console (or run via a browser tool) on `npm run dev`
// after a game has started. Plays every quest through the real UI and reports failures.
window.__autoplay = async function (limit = 100) {
  const g = window.__game;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const errors = [];
  const onErr = (e) => errors.push(String(e.message || e.reason));
  addEventListener('error', onErr);
  addEventListener('unhandledrejection', onErr);
  const byText = (root, re) => [...root.querySelectorAll('button')].find((b) => !b.disabled && re.test(b.textContent));
  const done = [], stuck = [], outside = { words: 0, drills: 0 };
  for (let n = 0; n < limit; n++) {
    const q = g.QUESTS.find((x) => !g.save.questsDone.includes(x.id) && x.requires.every((r) => g.save.questsDone.includes(r)) && !stuck.includes(x.id));
    if (!q) break;
    document.querySelectorAll('.overlay .x').forEach((b) => b.click());
    await sleep(30);
    void g.runQuest(q);
    let guard = 0, turn = 0, trail = '';
    while (!g.save.questsDone.includes(q.id) || document.querySelector('.overlay') || g.busy()) {
      await sleep(2);
      if (++guard > 1500) { stuck.push(q.id); trail = document.querySelector('.overlay')?.textContent.slice(0, 200) ?? ('no overlay busy=' + g.busy() + ' quest=' + JSON.stringify(g.save.quest) + ' find=' + q.steps[g.save.quest?.step ?? 0]?.type); break; }
      const step = g.save.quest ? q.steps[g.save.quest.step] : null;
      const m = [...document.querySelectorAll('.overlay')].at(-1);
      if (!m) {
        // practice done on foot: walk to the thing named, or stand on the right answer
        const asks = g.activity()?.asks?.();
        if (asks) {
          if (asks.stone === -1) byText(document.querySelector('.tracker'), /^Tiếp tục →/)?.click();
          else if (asks.word) { const w = g.world.wordPositions().find((p) => p.id === asks.word); g.world.teleport(w.x, w.z); g.activity().touch(asks.word); outside.words++; }
          else { const a = g.world.answerPositions().find((p) => p.i === asks.stone); if (a) { g.world.teleport(a.x, a.z); outside.drills++; await sleep(700); } }
          await sleep(30);
          continue;
        }
        if (step?.type === 'find') { const [x, z] = g.SPOT_POS[step.spot]; g.world.teleport(x, z); await sleep(40); }
        continue;
      }
      const go = byText(m, /^(Mình nhớ rồi|Bắt đầu →|Tiếp →|Tiếp tục →|Hoàn thành →|Xong →|Tự đi dạo|Tuyệt)/);
      if (go) { go.click(); continue; }
      if (step?.type === 'build' && m.querySelector('.rack')) {
        for (const w of step.answer.split(' ')) byText(m.querySelector('.rack'), new RegExp('^' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'))?.click();
        byText(m, /^Kiểm tra/)?.click(); await sleep(20); continue;
      }
      if (step?.type === 'serve' && m.querySelector('.menu')) {
        const i = +(m.textContent.match(/Khách (\d+)\//)?.[1] ?? 1) - 1;
        for (const it of step.orders[i].items) for (let k = 0; k < it.qty; k++)
          m.querySelector(`.dish[aria-label="Món ${g.WORDS.find((w) => w.id === it.word).icon}"]`)?.click();
        byText(m, /^Đưa món/)?.click(); continue;
      }
      const picks = [...m.querySelectorAll('.frame select:not(:disabled)')];
      if (picks.length) { picks.forEach((p) => (p.value = [...p.options].map((o) => o.value).find((v) => v && !v.startsWith('*')))); byText(m, /^Kiểm tra/)?.click(); await sleep(20); continue; }
      const area = m.querySelector('textarea');
      if (step?.type === 'write' && area && !area.disabled) { area.value = step.sample; byText(m, /^Kiểm tra/)?.click(); await sleep(20); continue; }
      const input = m.querySelector('input[type=text]:not(:disabled)');
      if (input) { input.value = 'x'; byText(m, /^Kiểm tra/)?.click(); continue; }
      const tile = m.querySelector('.rack .tile:not(:disabled)');
      if (tile) { tile.click(); continue; }
      if (m.querySelector('.rack') && byText(m, /^Kiểm tra/) && !byText(m, /^Kiểm tra/).disabled) { byText(m, /^Kiểm tra/).click(); continue; }
      const stay = byText(m, /^Ở lại đảo/);
      if (stay) { stay.click(); continue; }
      const reveal = byText(m, /^Hiện lựa chọn/);
      if (reveal) { reveal.click(); continue; }
      const opts = [...m.querySelectorAll('.option:not(:disabled)')];
      if (opts.length) { opts[turn++ % opts.length].click(); await sleep(step?.type === 'dialogue' ? 40 : 2); continue; }
    }
    if (trail) { errors.push(`stuck in ${q.id} step ${g.save.quest?.step}: ${trail}`); g.save.quest = null; g.save.questsDone.push(q.id); }
    else done.push(q.id);
  }
  removeEventListener('error', onErr);
  removeEventListener('unhandledrejection', onErr);
  return { done: done.length, total: g.QUESTS.length, stuck, outside, errors: errors.slice(0, 12) };
};
