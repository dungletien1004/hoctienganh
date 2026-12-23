// Hands and eyes for a playtester that is not a person: one browser, one player, commands over HTTP.
//   node tests/play-driver.mjs serve --port 7001 --url http://localhost:4181/ --dir <folder> [--view desk|phone] [--save <save.json>]
//   node tests/play-driver.mjs 7001 look            (any command below; prints what the player would see)
// The player can only do what a person can: look, tap, press, drag, type, wait. There is no way to read the page's code
// or state. Game time stands still between commands, so "play time" is time the game really ran, not thinking time.
// Silent: speech and sound are stubbed, and what a voice would have said is printed as "heard".
import { readFileSync, mkdirSync, appendFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const HELP = `look | tap <text> | tap #<n> | at <x> <y> | key <KeyW+KeyD> <ms> | press <Enter|Escape|KeyE> | drag <x1> <y1> <x2> <y2> [ms]
stick <dx> <dy> <ms>  (phone: thumb on the round pad, dx/dy from -1 to 1, up is -1) | type <text> | wait <ms>
note <text> | mark <text> (a milestone) | reload | leave (close the game) | back [days] (open it again, that many days later)
view <desk|phone> | offline | online | dialog <accept|dismiss> | hidden <ms> (switch to another tab for a while) | stats | quit`;

const [first, ...rest] = process.argv.slice(2);
if (first !== 'serve') {
  if (!first || !rest.length) { console.log(HELP); process.exit(0); }
  const r = await fetch(`http://127.0.0.1:${first}/`, { method: 'POST', body: JSON.stringify(rest) }).catch((e) => ({ text: async () => `driver not running: ${e.message}` }));
  console.log(await r.text());
  process.exit(0);
}

const opt = Object.fromEntries(rest.join(' ').split('--').filter(Boolean).map((s) => { const [k, ...v] = s.trim().split(' '); return [k, v.join(' ')]; }));
const { chromium } = await import('playwright-core');
const { createServer } = await import('node:http');
/** a game already some way in, for looking at later parts without playing up to them */
const seed = opt.save ? readFileSync(opt.save, 'utf8') : '';
const dir = opt.dir, url = opt.url ?? 'http://localhost:5173/';
mkdirSync(join(dir, 'shots'), { recursive: true });
const VIEWS = { desk: { viewport: { width: 1280, height: 720 } }, phone: { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } };

let view = opt.view || 'desk', context, page, shots = 0, commands = 0, played = 0, ranSince = 0, dayShift = 0, dialogAnswer = 'accept';
let errors = 0;
const heard = [], dialogs = [], gl = opt.gl === 'soft' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=d3d11', '--ignore-gpu-blocklist'];
const log = (o) => appendFileSync(join(dir, 'log.jsonl'), JSON.stringify({ n: commands, t: Math.round(played / 100) / 10, ...o }) + '\n');

async function open() {
  context = await chromium.launchPersistentContext(join(dir, 'profile'), {
    channel: process.env.E2E_CHANNEL ?? 'msedge', headless: true, permissions: [], serviceWorkers: 'block',
    args: ['--mute-audio', '--use-gl=angle', ...gl], ...VIEWS[view],
  });
  context.setDefaultTimeout(8000);
  page = context.pages()[0] ?? await context.newPage();
  await page.exposeBinding('__heard', (_, t) => { heard.push(t); });
  await page.addInitScript(() => {
    const voice = { name: 'Test English', lang: 'en-GB', default: true, localService: true, voiceURI: 'test' };
    speechSynthesis.getVoices = () => [voice];
    // the browser refuses a made-up voice, and the error would stop the game in the middle of an answer
    Object.defineProperty(SpeechSynthesisUtterance.prototype, 'voice', { configurable: true, get() { return this._v ?? null; }, set(v) { this._v = v; } });
    speechSynthesis.speak = (u) => { window.__heard(u.text); setTimeout(() => { u.onstart?.(new Event('start')); setTimeout(() => u.onend?.(new Event('end')), 300 + u.text.length * 60); }, 0); };
    speechSynthesis.cancel = () => {};
    Object.defineProperty(window, 'AudioContext', { value: undefined });
    Object.defineProperty(window, 'webkitAudioContext', { value: undefined });
  });
  page.on('pageerror', (e) => { errors++; log({ pageError: e.message, stack: e.stack?.slice(0, 600) }); });
  page.on('console', (m) => { if (m.type() === 'error') { errors++; log({ consoleError: m.text() }); } });
  page.on('dialog', async (d) => { dialogs.push(`[browser box: "${d.message()}" → ${dialogAnswer}]`); await (dialogAnswer === 'accept' ? d.accept() : d.dismiss()); });
  if (seed) await page.addInitScript((s) => { if (!localStorage.getItem('echo-isle-save')) localStorage.setItem('echo-isle-save', s); }, seed);
  await page.clock.install({ time: Date.now() + dayShift * 86_400_000 });
  await page.goto(url, { timeout: 60000 });
  running = true; ranSince = Date.now();
}

// ---- the clock runs only while a command is being carried out ----
let running = false;
async function resume() { if (!running) { await page.clock.resume(); running = true; ranSince = Date.now(); } }
async function pause() {
  if (!running) return;
  await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 20);
  played += Date.now() - ranSince; running = false;
}

/** what is on the screen in words: controls that can really be pressed, then the other text */
const read = () => page.evaluate(() => {
  const shown = (el) => {
    const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || Number(s.opacity) < 0.05 || r.bottom < 1 || r.right < 1 || r.top > innerHeight - 1 || r.left > innerWidth - 1) return null;
    const x = Math.min(innerWidth - 1, Math.max(0, r.x + r.width / 2)), y = Math.min(innerHeight - 1, Math.max(0, (Math.max(0, r.top) + Math.min(innerHeight, r.bottom)) / 2));
    const top = document.elementFromPoint(x, y);
    return { x: Math.round(x), y: Math.round(y), w: Math.round(r.width), h: Math.round(r.height), covered: s.pointerEvents !== 'none' && !(top && (el.contains(top) || top.contains(el))) };
  };
  const controls = [];
  for (const el of document.querySelectorAll('button, input, select, textarea, a, .stick')) {
    const at = shown(el);
    if (!at || at.covered) continue;
    controls.push({ ...at, kind: el.tagName.toLowerCase(), off: !!el.disabled, text: el.className === 'stick' ? '(round pad for walking)' : (el.innerText || el.value || el.getAttribute('aria-label') || el.placeholder || '').replace(/\s+/g, ' ').trim() });
  }
  const text = [];
  const walk = document.createTreeWalker(document.getElementById('ui') ?? document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const n = walk.currentNode, t = n.textContent.trim();
    if (!t || n.parentElement.closest('button')) continue;
    const at = shown(n.parentElement);
    if (at && !at.covered) text.push(t);
  }
  return { controls, text: text.join(' | '), more: [...document.querySelectorAll('.modal, .modal-body')].some((m) => m.scrollHeight > m.clientHeight + 8 && m.scrollTop + m.clientHeight < m.scrollHeight - 8) };
});

let last = [];
async function report(extra = '') {
  const s = await read();
  last = s.controls;
  const file = join(dir, 'shots', `${String(++shots).padStart(4, '0')}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 70 });
  const out = [
    extra, ...dialogs.splice(0),
    `TEXT: ${s.text}`,
    `CONTROLS: ${s.controls.map((c, i) => `#${i} ${c.kind === 'button' ? '' : `<${c.kind}> `}"${c.text}"${c.off ? ' (greyed out)' : ''} @${c.x},${c.y}`).join(' · ')}`,
    s.more ? '(the panel goes on below: use "scroll 400")' : '',
    heard.length ? `HEARD (English voice): ${heard.splice(0).join(' / ')}` : '',
    `SCREENSHOT: ${file}`, `[play time ${(played / 1000).toFixed(0)}s, action ${commands}]`,
  ].filter(Boolean).join('\n');
  return out;
}

async function run([cmd, ...a]) {
  commands++;
  const words = a.join(' '), num = a.map(Number);
  if (cmd === 'note' || cmd === 'mark') { log({ [cmd]: words }); return 'written down'; }
  if (cmd === 'stats') return JSON.stringify({ playSeconds: Math.round(played / 1000), actions: commands, shots });
  if (cmd === 'dialog') { dialogAnswer = words === 'dismiss' ? 'dismiss' : 'accept'; return `browser boxes will be answered: ${dialogAnswer}`; }
  if (cmd === 'help') return HELP;
  if (cmd === 'back') { dayShift += num[0] || 0; await open(); await page.waitForTimeout(2500); const o = await report(); await pause(); log({ cmd, days: dayShift }); return o; }
  if (cmd === 'leave') { await pause(); await context.close(); context = null; log({ cmd }); return 'the game is closed'; }
  if (cmd === 'view') { view = words; if (context) { await pause(); await context.close(); } await open(); await page.waitForTimeout(2500); const o = await report(); await pause(); log({ cmd, view }); return o; }
  if (!context) return 'the game is closed; use "back"';
  await resume();
  let said = '', settle = 450;
  try {
    if (cmd === 'tap') {
      const want = words.toLowerCase();
      const hit = /^#\d+$/.test(words) ? last[Number(words.slice(1))] : (await read()).controls.filter((c) => c.text.toLowerCase().includes(want)).sort((x, y) => x.text.length - y.text.length)[0];
      if (!hit) said = `nothing on the screen says "${words}"`;
      else if (view === 'phone') await page.touchscreen.tap(hit.x, hit.y); else await page.mouse.click(hit.x, hit.y);
      if (hit) said = `tapped "${hit.text}"${hit.off ? ' (it is greyed out)' : ''}`;
    } else if (cmd === 'at') { if (view === 'phone') await page.touchscreen.tap(num[0], num[1]); else await page.mouse.click(num[0], num[1]); settle = 1500; }
    else if (cmd === 'key') {
      const keys = a[0].split('+');
      for (const k of keys) await page.keyboard.down(k);
      await page.waitForTimeout(Math.min(15000, num[1] || 300));
      for (const k of keys) await page.keyboard.up(k);
    } else if (cmd === 'press') await page.keyboard.press(words);
    else if (cmd === 'type') await page.keyboard.type(words, { delay: 15 });
    else if (cmd === 'scroll') { const v = VIEWS[view].viewport; await page.mouse.move(v.width / 2, v.height * 0.6); await page.mouse.wheel(0, num[0] || 400); }
    else if (cmd === 'wait') await page.waitForTimeout(Math.min(60000, num[0] || 1000));
    else if (cmd === 'drag') { await page.mouse.move(num[0], num[1]); await page.mouse.down(); await page.mouse.move(num[2], num[3], { steps: 12 }); await page.waitForTimeout(num[4] || 50); await page.mouse.up(); }
    else if (cmd === 'stick') {
      const pad = (await read()).controls.find((c) => c.kind === 'div');
      if (!pad) said = 'no round pad on the screen';
      else {
        const cdp = await context.newCDPSession(page), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
        await touch('touchStart', pad.x, pad.y);
        await touch('touchMove', pad.x + num[0] * pad.w * 0.45, pad.y + num[1] * pad.h * 0.45);
        await page.waitForTimeout(Math.min(15000, num[2] || 500));
        await touch('touchEnd');
      }
    } else if (cmd === 'reload') { await page.reload(); settle = 2500; }
    else if (cmd === 'offline' || cmd === 'online') await context.setOffline(cmd === 'offline');
    else if (cmd === 'hidden') {
      const other = await context.newPage(); await other.bringToFront(); await other.waitForTimeout(num[0] || 3000); await other.close(); await page.bringToFront();
    } else if (cmd !== 'look') said = `unknown command. ${HELP}`;
  } catch (e) { said = `could not: ${e.message.split('\n')[0]}`; }
  await page.waitForTimeout(settle);
  const out = await report(said);
  await pause();
  log({ cmd, a: words, said, shot: shots });
  return out;
}

await open();
await page.waitForTimeout(2500);
await pause();
let queue = Promise.resolve();
createServer((req, res) => {
  let body = '';
  req.on('data', (d) => (body += d)).on('end', () => {
    queue = queue.then(async () => {
      const args = JSON.parse(body);
      if (args[0] === 'quit') { writeFileSync(join(dir, 'stats.json'), JSON.stringify({ playSeconds: Math.round(played / 1000), actions: commands, errors })); await context?.close(); res.end('bye'); setTimeout(() => process.exit(0), 200); return; }
      res.end(await run(args).catch((e) => `driver error: ${e.message}`));
    });
  });
}).listen(Number(opt.port), '127.0.0.1', () => console.log(`ready on ${opt.port}`));
