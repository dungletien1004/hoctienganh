import { dailyBoard, finish, gameCard, gamesOf, picksOf, walkAgain } from './ui/daily';
import { endingTitle, resultEl } from './ui/result';
import { newSpill, spillActivity } from './ui/spill';
import { giveGifts } from './game/shelf';
import { friendEl } from './ui/friends';
import { stretch, warmUp } from './game/ramp';
import { wakeActivity } from './ui/wake';
import { fitsGap, fitsGround, takeTurns, outingActivity, prepare, taskId, type Task } from './ui/outing';
import { POSTS } from './game/signposts';
import { signAt } from './ui/signs';
import { retellGame } from './ui/retell';
import { firstToday } from './game/daily';
import { today } from './ui/daily';
import { hasNews } from './game/friends';
import type { Activity, Host } from './ui/activity';
import { ABOUT, type GameId } from './game/daily';
import { LETTER_AFTER } from './content/letter';
import { blank } from './learning/challenge';
import './style.css';
import { WORDS } from './content/words';
import { DRILLS } from './content/drills';
import { NPCS } from './content/npcs';
import { QUESTS } from './content/quests';
import { ZONES, type Npc, type Quest, type SpotId, type Step, type Word, type ZoneId } from './content/types';
import { claim, load, newSave, persist, type SaveData } from './core/save';
import { World, type MoveInput, type Near } from './world/world';
import { SPOT_POS, ZONE_INFO, wordsTo, zoneAt } from './world/layout';
import { applyAttempt, charLevel, newWords, openZones, questState, reviewQueue, rollDay, zoneSaturation } from './game/rules';
import { dueIds, stage } from './learning/srs';
import { levelIndex } from './learning/proficiency';
import { ambience, canSpeak, sfx } from './audio/audio';
import { h, modal, onModalChange, toast, ui } from './ui/dom';
import { level, lineEl, speak, speakButton, viMode, type Ctx } from './ui/context';
import { dimmest, foggyZone, storyOver } from './game/after';
import { PLACE_VI, PLACES, placeSentence, placings, type Placing } from './game/place';
import { ask, challengeFor, learnCard, practice, record } from './ui/challenge';
import { dialogue } from './ui/dialogue';
import { build, mystery, sequence, serve, write } from './ui/steps';
import { earGame } from './ui/ears';
import { jobBoard, payShift } from './ui/jobs';
import { award } from './game/achievements';
import { HUNT_MIN_WORDS, huntTargets, pick, type Hunt } from './game/hunt';
import { PAGES } from './content/pages';
import { CHATTER } from './content/chatter';
import { readPage } from './ui/pages';
import { SPOT_VI, type Errand } from './game/jobs';
import { dayKey, shuffle } from './core/util';
import { daily, garden, LEVEL_NAMES, notebook, settings, shop, WEARABLE } from './ui/panels';
import { map } from './ui/map';
import { raceGame } from './ui/race';
import { rulesButton } from './ui/howto';
import { towerGame } from './ui/tower';
import { creator, placementTest, titleScreen } from './ui/intro';
import { coach, covers, glow, momoSays, pointer } from './ui/guide';
import { questDone } from './ui/questdone';
import { lost, newNudge } from './game/nudge';

const stored = load();
const save: SaveData = stored ?? newSave();
const canvas = document.getElementById('game') as HTMLCanvasElement;

let world: World;
try {
  world = new World(canvas, save.settings.quality === 'high' && !matchMedia('(pointer: coarse)').matches);
} catch (e) {
  ui().append(h('div', { class: 'title-screen' }, h('h1', {}, 'Echo Isle'), h('p', {}, 'Trình duyệt không khởi tạo được đồ họa 3D (WebGL). Hãy thử trình duyệt khác hoặc bật tăng tốc phần cứng.')));
  throw e;
}

const ctx: Ctx = { save, words: WORDS, drills: DRILLS, npcs: NPCS, quests: QUESTS, commit };
let started = false;
let busy = 0;
const knownIds = new Set([...WORDS, ...DRILLS].map((x) => x.id));
const npcById = (id: string) => NPCS.find((n) => n.id === id)!;
const npcZone = (n: Npc) => zoneAt(...SPOT_POS[n.spot]);
const stateOf = (q: Quest) => { const n = npcById(q.npc); return questState(q, save, npcZone(n), (id) => QUESTS.find((x) => x.id === id)!.level); };

// ---------- HUD ----------

const hudStats = h('div', { class: 'stats' });
const tracker = h('div', { class: 'tracker' });
const prompt = h('button', { class: 'interact', hidden: true, onclick: () => void interact() });
const stick = h('div', { class: 'stick' }, h('i', {}));
const menuButton = (icon: string, label: string, open: () => void) =>
  h('button', { class: 'menu-btn', title: label, 'aria-label': label, onclick: () => { sfx.click(); open(); } }, icon, h('small', {}, label));
/** On small screens only the two most used buttons stay; the rest fold away. */
const menus = h('nav', { class: 'menus' });
const more = menuButton('☰', 'Thêm', () => menus.classList.toggle('open'));
more.classList.add('more');
menus.addEventListener('click', (e) => { if ((e.target as Element).closest('button') !== more) menus.classList.remove('open'); });
menus.append(
  menuButton('📒', 'Sổ tay', () => notebook(ctx)),
  menuButton('🗺️', 'Bản đồ', () => map(ctx, [world.pos.x, world.pos.z], world.target, travel, world['heading'])),
  menuButton('🎲', 'Trò chơi', () => dailyBoard(ctx, beginActivity)),
  menuButton('🌱', 'Vườn', () => garden(ctx)),
  menuButton('💼', 'Việc làm', () => jobBoard(ctx, startErrands, startHunt, startPlacing)),
  menuButton('👂', 'Tai thính', () => earGame(ctx)),
  menuButton('📅', 'Hôm nay', () => daily(ctx)),
  menuButton('🛍️', 'Cửa hàng', () => shop(ctx, applyLook)),
  menuButton('⚙️', 'Cài đặt', () => {
    settings(ctx, () => {});
    ui().querySelector('.overlay:last-of-type .modal-body')?.append(h('button', { class: 'ghost', onclick: () => { save.guided = false; moved = false; from = null; commit(); (ui().querySelector('.overlay .x') as HTMLElement | null)?.click(); } }, '🦜 Xem lại hướng dẫn đi lại'));
  }),
  more,
);
for (const b of [...menus.children].slice(3, -1)) b.classList.add('extra');

/** quests done before a button of the menu appears; the rest is noise to someone still learning to walk */
const OPENS: Record<string, number> = { 'Sổ tay': 1, 'Bản đồ': 1, 'Trò chơi': 2, 'Cửa hàng': 2, 'Vườn': 3, 'Việc làm': 3, 'Tai thính': 3, 'Hôm nay': 3 };
function openMenus() {
  // someone who tested in has played games before and is shown everything once the first quest is behind them
  const n = save.questsDone.length + (levelIndex(save.placed ?? 'PreA1') >= 2 && save.questsDone.length ? 3 : 0) + (save.awakened.length >= 12 ? 3 : 0);
  const fresh: string[] = [];
  for (const b of [...menus.children] as HTMLElement[]) {
    const need = OPENS[b.title];
    if (need === undefined) continue;
    if (b.hidden && n >= need) fresh.push(b.title);
    b.hidden = n < need;
  }
  more.hidden = n < 2;
  // with nothing to fold away yet, the settings stand in the open
  [...menus.children].find((b) => (b as HTMLElement).title === 'Cài đặt')?.classList.toggle('extra', n >= 2);
  return fresh;
}
const hud = h('div', { class: 'hud', hidden: true },
  h('div', { class: 'top-left' }, hudStats, tracker),
  menus,
  prompt, stick,
);
const momo = coach(() => { save.guided = true; commit(); });
const aim = pointer(() => goThere());
hud.append(momo.el, aim.el);
ui().append(hud);

/** how near counts as there, for the walk that is done for the player */
const NEAR = 2.3;
/** the rings round a landmark are the answer: the walk ends before them, where all four can be seen */
const RINGS_SEEN = 9;
function goThere() {
  const t = world.target;
  if (!t) return;
  sfx.click();
  // there already
  if (!placing && Math.hypot(t[0] - world.pos.x, t[1] - world.pos.z) < NEAR + 0.4) return;
  if (!world.walkTowards(t[0], t[1], placing ? RINGS_SEEN : NEAR)) toast('🔒 Chưa có đường tới đó. Mở thêm khu bằng cách đánh thức từ.', 4000);
}

/** the place looked for now that the player was not told the way to, and whether the arrow has come on by itself */
const nudge = newNudge();
const keyOf = (t: { spot: SpotId } | { x: number; z: number } | null) => (!t ? '' : 'spot' in t ? t.spot : `${t.x.toFixed(1)},${t.z.toFixed(1)}`);
/** the arrow of a `find` step that was asked for with the hint button */
let findHint = '';
function sought(): { spot: SpotId } | { x: number; z: number } | null {
  if (activity) {
    const asked = activity.asks?.();
    return activity.help?.() ?? (asked && 'word' in asked ? world.wordPositions().find((w) => w.id === asked.word) ?? null : null);
  }
  if (hunt || placing) return null;
  if (errands.length) return { spot: errands[0].spot };
  const step = activeQuest()?.steps[save.quest!.step];
  return step?.type === 'find' ? { spot: step.spot } : null;
}
/** in the very first quest (the first three of a beginner) the way is always shown: it is there to teach walking and pressing, not to test listening */
const nudged = () => { const s = sought(); return s && (save.questsDone.length < (levelIndex(level(ctx)) <= 1 ? 3 : 1) || (nudge.on && nudge.key === keyOf(s))) ? s : null; };

function seek(dt: number) {
  const s = sought();
  if (!s || world.frozen) return;
  const [x, z] = 'spot' in s ? SPOT_POS[s.spot] : [s.x, s.z];
  // a beginner is helped sooner; a strong player is left to work it out for longer
  if (lost(nudge, keyOf(s), Math.hypot(x - world.pos.x, z - world.pos.z), dt, levelIndex(level(ctx)) <= 2 ? 25 : 60)) {
    // shown the way, what follows no longer says that the words were understood
    activity?.helped?.();
    toast('💡 Đi theo mũi tên vàng nhé.', 3500);
    drawTracker();
  }
}

function travel(zone: ZoneId) {
  const z = ZONE_INFO[zone];
  world.teleport(z.x + 2, z.z + z.r * 0.45);
}

const drawYard = () => world.setYard(save.yard, (id) => WORDS.find((w) => w.id === id)!.en);

function applyLook() {
  drawYard();
  world.setPlayerLook(save.look);
  const pet = WEARABLE.find((s) => s.slot === 'pet' && save.owned.includes(`wear:${s.id}`));
  world.setPetColor(pet?.value ?? '#45c4b0');
}

function activeQuest() {
  return save.quest ? QUESTS.find((q) => q.id === save.quest!.id) ?? null : null;
}

/** Someone who tested higher is pointed at their own level first, never back to the beginning while anything nearer is left. */
const storyFrom = () => { const at = levelIndex(save.placed ?? 'PreA1'); return at >= levelIndex('C1') ? levelIndex('B1') : at - 1; };

/** The zone the story goes on in, when it is still locked and nothing of the story is left outside it. */
function behind(next: Quest | null): ZoneId | null {
  const waiting = QUESTS.find((q) => q.main && levelIndex(q.level) >= storyFrom() && !save.questsDone.includes(q.id) && q.requires.every((r) => save.questsDone.includes(r)) && stateOf(q) === 'locked');
  if (!waiting || (next?.main && levelIndex(next.level) >= storyFrom())) return null;
  const zone = npcZone(npcById(waiting.npc));
  return zone && !openZones(save).has(zone) ? zone : null;
}

function nextMain(): Quest | null {
  const ready = QUESTS.filter((q) => stateOf(q) === 'available');
  const near = ready.filter((q) => levelIndex(q.level) >= storyFrom());
  // a step up is fine; a climb of two bands waits while something nearer is left to do
  const reach = near.filter((q) => stretch(q.level, level(ctx)) <= 1);
  return reach.find((q) => q.main) ?? reach[0] ?? near.find((q) => q.main) ?? near[0] ?? ready.find((q) => q.main) ?? ready[0] ?? null;
}

let errands: Errand[] = [];
/** a daily game being walked through the island */
let activity: Activity | null = null;

function beginActivity(id: GameId, make?: (host: Host) => Activity) {
  if (!make) return id === 'tower' ? towerGame(ctx) : raceGame(ctx, world);
  world.takeDrop(null);
  world.setCalling([]);
  world.layAnswers(null);
  endHunt();
  errands = [];
  if (placing) stopPlacing();
  // remembered until it ends, so that a page reloaded half-way can offer the same round again
  save.games.rounds.walk = [id];
  const over = () => { activity = null; delete save.games.rounds.walk; drawTracker(); };
  const game = make({
    where: (id) => world.wordPositions().find((p) => p.id === id) ?? null,
    redraw: () => drawTracker(),
    quit: over,
    end: (line, won = true, missed = []) => {
      over();
      const pay = finish(ctx, id, won);
      commit();
      const m = modal(endingTitle(id, won));
      m.body.append(resultEl(ctx, { id, line, won, pay, missed, leave: m.close,
        again: () => { m.close(); walkAgain(ctx, id, beginActivity); }, other: () => { m.close(); dailyBoard(ctx, beginActivity); } }));
    },
  });
  activity = { ...game, panel: () => [...game.panel(), rulesButton(id)] };
  drawTracker();
}
let errandHinted = false;

// ---------- echo hunt ----------

let hunt: Hunt | null = null;
const huntWord = () => WORDS.find((w) => w.id === hunt!.queue[0])!;
/** Strong players hear a whole sentence with the word hidden; a miss brings the plain word back. */
function huntClue() {
  const word = huntWord();
  if (hunt!.missed || !(storyOver(save) || levelIndex(level(ctx)) >= levelIndex('B1'))) return null;
  return blank(word.ex, word.en);
}
const sayHunt = () => speak(ctx, huntClue()?.replace('_____', 'hmm') ?? huntWord().en);

/** One thing at a time: a job taken up puts away whatever was being played. */
function dropActivity() {
  if (!activity) return;
  activity = null;
  delete save.games.rounds.walk;
  world.takeDrop(null);
  world.setCalling([]);
  world.layAnswers(null);
  world.setWordLabels(true);
}

function startHunt() {
  dropActivity();
  if (placing) stopPlacing();
  const ids = huntTargets(world.wordPositions(), world.pos);
  if (!ids) return toast(`Cần đánh thức ít nhất ${HUNT_MIN_WORDS} từ ở cùng một khu.`, 4000);
  errands = [];
  hunt = { queue: ids, total: ids.length, missed: false, right: 0 };
  world.setWordLabels(false);
  drawTracker();
  sayHunt();
}

/** the zone whose wisp started this hunt, when it was a wisp and not a job */
let huntFor: ZoneId | null = null;

function endHunt() {
  hunt = null;
  huntFor = null;
  world.setWordLabels(true);
  drawTracker();
}

function huntPick(id: string) {
  const word = huntWord();
  const picked = WORDS.find((w) => w.id === id)!;
  // read before the pick moves on to the next word
  const fromSentence = !!huntClue();
  const r = pick(hunt!, id);
  // a guess from a sentence shows reading wit, not hearing: only the plain word counts as listening
  if (r.clean && !fromSentence) applyAttempt(save, { id: word.id, level: word.level, skill: 'listening', ok: r.correct, hinted: false, given: picked.en, expected: word.en, where: 'hunt' });
  if (!r.correct) {
    sfx.bad();
    toast(`Đó là ${picked.vi}. Nghe lại nhé.`);
    return sayHunt();
  }
  sfx.good();
  toast(`✨ ${word.en} = ${word.vi}`);
  if (r.done && huntFor) {
    // the wisp's round: the same reward as answering its questions, by the same half-right rule
    const won = hunt!.right * 2 >= hunt!.total, zone = huntFor;
    endHunt();
    if (won) { save.daily.wisps++; save.coins += 8; world.calmWisps(zone, 150); sfx.coin(); toast('👻 Đốm Sương tan biến · +8 🪙'); }
    else toast('Đốm Sương lảng đi… nó sẽ quay lại.');
  } else if (r.done) {
    const coins = 5 * hunt!.right;
    toast(`🔊 Săn xong: ${hunt!.right}/${hunt!.total} lần đúng ngay`, 4500);
    endHunt();
    payShift(ctx, coins);
  } else {
    drawTracker();
    setTimeout(() => { if (hunt) sayHunt(); }, 900);
  }
  commit();
}

function startErrands(list: Errand[]) {
  dropActivity();
  if (placing) stopPlacing();
  if (hunt) endHunt();
  if (!list.length) return;
  errands = list;
  nextErrand();
}

/** Acting out prepositions: walk into the ring that matches the sentence and stay a moment. */
let placing: { queue: Placing[]; total: number; inside: number; since: number; tried: boolean; /** the meaning was asked for */ shown: boolean; /** the rings are in sight: from here on only the sentence matters */ there: boolean; /** since when they have stood in a ring that does not count */ stood?: number } | null = null;

function startPlacing() {
  dropActivity();
  if (hunt) endHunt();
  errands = [];
  const open = openZones(save);
  const queue = placings(4, (s) => { const z = zoneAt(...SPOT_POS[s]); return !z || open.has(z); });
  placing = { queue, total: queue.length, inside: -1, since: 0, tried: false, shown: false, there: false };
  nextPlacing();
}

function nextPlacing() {
  const p = placing!.queue[0];
  placing!.tried = placing!.shown = placing!.there = false;
  placing!.inside = -1;
  world.setRings(SPOT_POS[p.spot]);
  // wherever the player already stands is not an answer: only moving to a ring is
  placing!.inside = world.ringAt();
  placing!.since = 0;
  speak(ctx, placeSentence(p));
  drawTracker();
}

function stopPlacing() {
  placing = null;
  world.widen(false);
  world.setRings(null);
  drawTracker();
}

function checkPlacing() {
  if (!placing || busy) return;
  if (!placing.there) {
    const [x, z] = SPOT_POS[placing.queue[0].spot];
    if (Math.hypot(x - world.pos.x, z - world.pos.z) < RINGS_SEEN + 1) {
      // look at the landmark from here: all four rings round it, and the sides as they will be judged
      placing.there = true;
      world.face(x, z);
      world.widen(true);
      // a ring that turned up under the player's feet is not an answer
      placing.inside = world.ringAt();
      placing.since = 0;
      drawTracker();
    }
  }
  const at = world.ringAt();
  if (at !== placing.inside) {
    placing.inside = at;
    placing.since = performance.now();
    placing.stood = undefined;
    return;
  }
  // a moment of standing still, so walking across a ring is not an answer
  // told how to answer, someone standing in a ring that does not count (it turned up under them, or was just judged)
  if (at >= 0 && !placing.since && performance.now() - (placing.stood ??= performance.now()) > 5000) {
    placing.stood = Infinity;
    toast('🧺 Bước ra ngoài, rồi vào vòng bạn chọn và đứng yên nhé.', 4000);
  }
  if (at < 0 || !placing.since || performance.now() - placing.since < 900) return;
  placing.since = 0;
  const p = placing.queue[0];
  const ok = at === p.place;
  if (!placing.tried) applyAttempt(save, { id: `place:${p.place}`, level: 'A1', skill: 'listening', ok, hinted: placing.shown, point: 'preposition-place', given: PLACES[at], expected: PLACES[p.place] });
  placing.tried = true;
  if (!ok) {
    sfx.bad();
    toast(`That is ${PLACES[at]} ${p.spotName}. (${PLACE_VI[at]}) Thử chỗ khác nhé.`, 3500);
    commit();
    return;
  }
  sfx.good();
  toast(`✨ ${placeSentence(p)} · ${PLACE_VI[p.place]}`, 3000);
  world.burst(world.pos.x, 1.5, world.pos.z);
  placing.queue.shift();
  if (placing.queue.length) nextPlacing();
  else {
    stopPlacing();
    payShift(ctx, 30);
  }
  commit();
}

function nextErrand() {
  errandHinted = false;
  speak(ctx, errands[0].say.en);
  drawTracker();
}

/** Zones whose words are all restored but whose great wisp has not been beaten. */
/** share of a zone's things that have to be awake before its fog lord appears */
const BOSS_AT = 0.65;

function bossZones(): Set<ZoneId> {
  const sat = zoneSaturation(WORDS, new Set(save.awakened));
  const bosses = new Set(ZONES.filter((z) => sat[z] >= BOSS_AT && openZones(save).has(z) && !save.badges.includes(`boss_${z}`)));
  const back = foggyZone(save, dayKey());
  if (back) bosses.add(back);
  return bosses;
}

async function bossFight(zone: ZoneId) {
  if (busy) return;
  busy++;
  // a returning fog goes after the words that are fading, not random ones
  const again = save.badges.includes(`boss_${zone}`);
  const pool = shuffle(WORDS.filter((w) => w.zone === zone && w.icon));
  if (again) pool.sort((a, b) => (save.cards[a.id]?.stability ?? 0) - (save.cards[b.id]?.stability ?? 0));
  const words = pool.slice(0, 7);
  const drills = shuffle(DRILLS.filter((d) => d.level === ZONE_INFO[zone].level)).slice(0, 3);
  sfx.wisp();
  const r = await practice(ctx, `⚔️ Sương Chúa ở ${ZONE_INFO[zone].vi}`, [...words, ...drills].map((x) => x.id), {
    intro: h('div', {}, h('div', { class: 'big-icon' }, '🌪️'), h('p', {}, 'Sương Chúa gom hết những gì bạn đã trả lại cho khu này. Đúng từ 7 trên 10 để giải phóng nó.')),
    kinds: words.map((_, i) => (['recall', 'listen', 'spell'] as const)[i % 3]),
    summary: true,
  });
  busy--;
  if (r.finished && r.total && r.right / r.total >= 0.7) {
    if (again) save.fogDay = dayKey();
    else save.badges.push(`boss_${zone}`);
    const pay = again ? 60 : 100;
    save.coins += pay;
    save.xp += pay;
    sfx.awaken();
    toast(again ? `🌤️ Sương ở ${ZONE_INFO[zone].vi} tan rồi! +${pay} 🪙` : `🛡️ Bạn đã giải phóng ${ZONE_INFO[zone].vi}! +${pay} 🪙`, 5000);
  } else if (r.finished) toast(`Đúng ${r.right}/${r.total}. Ôn thêm rồi quay lại nhé.`, 4000);
  commit();
}

/** Islanders with a story not yet heard, unless the main quest is waiting with them: that mark matters more. */
const confidants = () => NPCS.filter((n) => hasNews(save, n.id, QUESTS) && !QUESTS.some((q) => q.main && q.npc === n.id && stateOf(q) === 'available'))
  .map((n) => ({ npcId: n.id, badge: '💛' }));

/** the menu was drawn once: what appears after that is news */
let loaded = false;
/** tens of words met when the game was opened; -1 until the first count */
let milestone = -1;

function commit() {
  if (started) {
    rollDay(save);
    for (const b of award(save)) toast(`${b.icon} Thành tựu: ${b.name}`, 4000);
    for (const g of giveGifts(save)) toast(`🎁 Quà ${g.days} ngày ghé đảo: ${g.icon} ${g.name}. Mặc ở 🛍️ Cửa hàng nhé!`, 7000);
  }
  persist(save);
  if (!started) return;
  drawYard();
  for (const name of openMenus()) if (loaded) { const b = [...menus.children].find((x) => (x as HTMLElement).title === name) as HTMLElement; glow(b, true); b.addEventListener('click', () => glow(b, false), { once: true }); }
  loaded = true;
  // boards full of mistakes read like orders to somebody new, so they wait
  world.showSigns(save.questsDone.length >= 2 || levelIndex(save.placed ?? 'PreA1') >= 2);
  world.trail = save.questsDone.length < 4 && levelIndex(level(ctx)) <= 2;
  world.setBosses(bossZones());
  world.setPages(PAGES, new Set(save.pages));
  world.setSigns(new Set(save.signs));
  const open = openZones(save);
  world.setZones(open, zoneSaturation(WORDS, new Set(save.awakened)));
  const due = dueIds(save.cards).filter((id) => WORDS.some((w) => w.id === id)).length;
  const mine = WORDS.filter((w) => save.cards[w.id]);
  const met = mine.length, firm = mine.filter((w) => stage(save.cards, w.id) >= 3).length;
  // every ten words is said out loud: the level may not have moved, the learner has
  if (milestone < 0) milestone = Math.floor(met / 10);
  else if (Math.floor(met / 10) < milestone) milestone = Math.floor(met / 10);
  else if (Math.floor(met / 10) > milestone) {
    milestone = Math.floor(met / 10);
    toast(`📚 Bạn đã gặp ${milestone * 10} từ tiếng Anh${firm ? `, ${firm} từ đã nhớ vững` : ''}${save.signs.length ? `, sửa ${save.signs.length} biển` : ''}. Cứ thế nhé!`, 6000);
  }
  hudStats.replaceChildren(
    h('span', { class: 'minor', title: 'Cấp nhân vật (không phải trình độ tiếng Anh)' }, `⭐ ${charLevel(save.xp)}`),
    h('span', { title: 'Mức tiếng Anh đang luyện, và số từ bạn đã gặp. Mức đổi chậm; số từ thì tăng mỗi ngày.' }, `🎓 ${LEVEL_NAMES[level(ctx)]} · 📚 ${met}`),
    h('span', { title: 'Xu: kiếm từ nhiệm vụ và trò chơi, tiêu ở Cửa hàng' }, `🪙 ${save.coins}`),
    h('span', { class: 'minor', title: 'Số ngày đã ghé đảo' }, `📆 ${save.streak.days}`),
    h('span', { class: 'minor', title: 'Từ đã đánh thức' }, `🎨 ${save.awakened.length}`),
    ...(due && save.questsDone.length >= 3 ? [h('span', { class: 'due', title: 'Cây đang khát trong Vườn từ' }, `💧 ${due}`)] : []),
  );
  // a sign without words: what it stands for is one tap away
  for (const s of hudStats.children) (s as HTMLElement).onclick = () => toast((s as HTMLElement).title, 5000);
  hudStats.classList.toggle('plain', !save.questsDone.length);
  world.setGarden(WORDS.filter((w) => save.cards[w.id]).map((w) => ({ stage: stage(save.cards, w.id), thirsty: save.cards[w.id].due.getTime() <= Date.now() })));

  const marks: Record<string, string> = {};
  for (const q of QUESTS) {
    const s = stateOf(q);
    if (s === 'active') marks[q.npc] = '…';
    else if (s === 'available' && !marks[q.npc]) marks[q.npc] = q.main ? '❗' : '❔';
  }
  world.setNpcMarks(marks);
  drawTracker();
}

function drawTracker() {
  drawPanel();
  const small = !world.target || placing?.there;
  if (!small) {
    const row = [...tracker.children].filter((x) => x.classList.contains('row')).pop() ?? tracker.appendChild(h('div', { class: 'row wrap' }));
    row.prepend(h('button', { class: 'go small', title: 'Nhân vật tự đi tới chỗ mũi tên', onclick: goThere }, '🚶 Tới đó'));
  }
  // on a phone the panel can be put away to its first line, so that it does not lie over the thing looked for
  tracker.append(h('button', { class: 'fold', 'aria-label': 'Thu gọn hoặc mở khung việc', onclick: () => { tracker.classList.toggle('folded'); } }, '▾'));
}

function drawPanel() {
  // while putting things down the panel shrinks so the rings behind it stay visible
  tracker.classList.toggle('placing', !!placing);
  world.setActors(activity ? activity.actors?.() ?? [] : confidants());
  const quest = activeQuest();
  const walking = quest?.steps[save.quest!.step];
  world.setCarry(placing ? placing.queue[0].thing : walking?.type === 'find' ? walking.carry ?? null : null);
  if (activity) {
    const spot = activity.marker?.();
    world.setMarker(spot ? { spot } : activity.arrow?.() ?? nudged());
    tracker.replaceChildren(...activity.panel().filter((n): n is Node | string => !!n));
    return;
  }
  if (placing) {
    const p = placing.queue[0];
    world.setMarker({ spot: p.spot });
    tracker.replaceChildren(h('b', {}, `🧺 Đặt vào đâu? · ${ZONE_INFO[zoneAt(...SPOT_POS[p.spot])!]?.vi ?? ''} (${placing.total - placing.queue.length + 1}/${placing.total})`),
      h('div', {}, speakButton(ctx, placeSentence(p)), ' ', placeSentence(p)),
      // said once: on a phone this line would hide the rings
      placing.queue.length === placing.total && !placing.shown ? h('small', {}, 'Đi vào vòng đúng. Trước, sau, trái, phải tính theo màn hình bạn đang nhìn.') : '',
      h('div', { class: 'row' }, placing.shown ? '' : h('button', { class: 'ghost small', onclick: () => { placing!.shown = true; drawTracker(); } }, 'Dịch'), h('button', { class: 'ghost small', onclick: stopPlacing }, 'Bỏ ca')),
      placing.shown ? h('div', { class: 'vi' }, `Đặt ở ${PLACE_VI[p.place]} ${SPOT_VI[p.spot] ?? p.spotName}.`) : '');
    return;
  }
  if (hunt) {
    world.setMarker(null);
    tracker.replaceChildren(h('b', {}, `${huntFor ? '👻 Đốm Sương giấu tên' : '🔊 Săn tiếng vọng'} (${hunt.total - hunt.queue.length + 1}/${hunt.total})`),
      h('div', {}, canSpeak() ? (huntClue() ? `Nghe cả câu, đoán từ bị “hmm” (bắt đầu bằng “${huntWord().en[0]}”) rồi tới đúng vật.` : 'Nghe rồi tới đúng vật đó.') : huntClue() ? `${huntClue()} (từ bắt đầu bằng “${huntWord().en[0]}”, máy không có giọng đọc)` : `Tới đúng vật: “${huntWord().en}” (máy không có giọng đọc)`),
      h('div', { class: 'row' },
        h('button', { class: 'speak', onclick: sayHunt }, '🔊 Nghe lại'),
        h('button', { class: 'ghost small', onclick: endHunt }, 'Thôi')));
    return;
  }
  if (errands.length) {
    const e = errands[0];
    world.setMarker(errandHinted ? { spot: e.spot } : nudged());
    tracker.replaceChildren(h('b', {}, `📦 Giao hàng (còn ${errands.length})`), h('div', {}, speakButton(ctx, e.say.en), ' ', e.say.en),
      h('div', { class: 'row' },
        h('button', { class: 'ghost small', onclick: () => { errandHinted = true; drawTracker(); } }, '💡 Chỉ đường'),
        h('button', { class: 'ghost small', onclick: () => { errands = []; drawTracker(); } }, 'Bỏ ca')));
    return;
  }
  const q = activeQuest();
  if (q) {
    const step = q.steps[save.quest!.step];
    if (step?.type === 'find') {
      // the very first walk is shown the way at once: it teaches what the arrow is for
      const key = `${q.id}:${save.quest!.step}`, shown = findHint === key || !save.questsDone.length;
      world.setMarker(shown ? { spot: step.spot } : nudged());
      tracker.replaceChildren(h('b', {}, `📜 ${viMode(ctx) === 'show' ? q.title.vi : q.title.en}`), h('div', {}, speakButton(ctx, step.instruction.en), ' ', step.instruction.en),
        step.carry ? h('small', {}, '🎒 Bạn đang mang theo món này rồi.') : '',
        viMode(ctx) === 'show' ? h('div', { class: 'vi' }, step.instruction.vi) : '',
        shown || nudged() ? '' : h('div', { class: 'row' }, h('button', { class: 'ghost small', onclick: () => { findHint = key; if (viMode(ctx) !== 'show') toast(step.instruction.vi, 5000); drawTracker(); } }, '💡 Chỉ đường')));
    } else {
      world.setMarker({ npc: q.npc });
      tracker.replaceChildren(h('b', {}, `📜 ${viMode(ctx) === 'show' ? q.title.vi : q.title.en}`), h('div', {}, `Đang làm dở với ${npcById(q.npc).name}.`),
        h('div', { class: 'row wrap' }, h('button', { class: 'primary small', onclick: () => void runQuest(q) }, 'Tiếp tục')));
    }
    return;
  }
  const next = nextMain(), shut = behind(next);
  // the story goes on behind a locked zone: say what opens it rather than sending the player back
  if (shut) {
    const open = openZones(save);
    const grey = world.wordPositions().filter((w) => !w.awake && open.has(w.zone))
      .sort((a, b) => Math.hypot(a.x - world.pos.x, a.z - world.pos.z) - Math.hypot(b.x - world.pos.x, b.z - world.pos.z))[0];
    world.setMarker(grey ? { x: grey.x, z: grey.z } : null);
    tracker.replaceChildren(h('b', {}, `🎨 Đánh thức thêm ${wordsTo(shut, save.awakened.length, save.placed)} từ`),
      h('div', {}, `để mở ${ZONE_INFO[shut].vi}. Tới vật xám ở chỗ mũi tên vàng.`));
    return;
  }
  // every quest left is far below the player: say so, and offer what is at their level instead
  if (next && levelIndex(next.level) < storyFrom() && stretch(next.level, level(ctx)) <= -2) {
    world.setMarker(null);
    const due = reviewQueue(save, knownIds, 6);
    const left = QUESTS.filter((q) => stateOf(q) === 'available').length;
    tracker.replaceChildren(h('b', {}, '🏁 Bạn đã làm hết việc đúng mức'),
      h('div', {}, 'Thử sức ở những chỗ khó dần theo bạn:'),
      h('div', { class: 'row wrap' },
        h('button', { class: 'primary small', onclick: () => towerGame(ctx) }, '🏰 Tháp Sương'),
        h('button', { class: 'ghost small', onclick: () => dailyBoard(ctx, beginActivity) }, '🎲 Trò hôm nay'),
        due.length ? h('button', { class: 'ghost small', onclick: () => void practice(ctx, '🌱 Ôn lại', due, { summary: true }).then(() => commit()) }, `🌱 Ôn ${due.length} mục`) : ''),
      h('small', {}, `Còn ${left} việc dễ hơn (dấu ❗ ❔ trên đầu cư dân), thích nghe hết chuyện thì ghé.`));
    return;
  }
  if (next) {
    world.setMarker({ npc: next.npc });
    const gap = stretch(next.level, level(ctx));
    tracker.replaceChildren(h('b', {}, `❗ Tới gặp ${npcById(next.npc).name}`), h('div', {}, next.hookVi),
      gap >= 1 ? h('small', {}, `⛰️ Mức ${LEVEL_NAMES[next.level]}, cao hơn mức bạn đang luyện ${gap} bậc.`) : '');
  } else if (storyOver(save) && dimmest(save, WORDS)) {
    const d = dimmest(save, WORDS)!;
    world.setMarker(null);
    tracker.replaceChildren(h('b', {}, `🌟 Làm ${ZONE_INFO[d.zone].vi} rực rỡ`),
      h('div', {}, `${d.strong}/${d.total} từ đã nhớ vững.`),
      d.due.length
        ? h('button', { class: 'primary small', onclick: () => void practice(ctx, `🌟 ${ZONE_INFO[d.zone].vi}`, d.due, { summary: true }).then(() => commit()) }, `Ôn ${d.due.length} từ đến hạn`)
        : h('small', {}, 'Chưa có từ nào đến hạn. Mai quay lại nhé.'));
  } else {
    world.setMarker(null);
    const locked = QUESTS.some((x) => stateOf(x) === 'locked');
    tracker.replaceChildren(h('b', {}, locked ? '🎨 Đánh thức thêm từ' : '🏝️ Bạn đã hoàn thành mọi nhiệm vụ'),
      h('div', {}, locked ? 'Chạm các bong bóng xám để mở khu vực mới.' : 'Hãy chăm vườn từ để giữ đảo luôn rực rỡ.'));
  }
}

// ---------- quests ----------


async function runStep(q: Quest, step: Step, key: string): Promise<boolean> {
  const npc = npcById(q.npc);
  switch (step.type) {
    case 'dialogue': {
      const choice = step.choices ? { choices: step.choices, answer: step.answer ?? 0, explainVi: step.explainVi } : undefined;
      const r = await dialogue(ctx, npc, step.lines, choice);
      if (r.finished && choice) applyAttempt(save, { id: key, level: q.level, skill: 'listening', ok: r.firstTry, given: r.given, expected: step.choices![step.answer ?? 0].en });
      return r.finished;
    }
    case 'practice': {
      const ids = [...(step.words ?? []), ...(step.drills ?? [])];
      const intro = h('div', {}, h('p', {}, h('b', {}, `${npc.name}: `), step.intro.en, speakButton(ctx, step.intro.en)), h('p', { class: 'vi' }, step.intro.vi));
      return (await practice(ctx, `🎯 ${q.title.en}`, ids, { intro })).finished;
    }
    case 'serve': return serve(ctx, key, step, q.level);
    case 'sequence': return sequence(ctx, key, step, q.level);
    case 'build': return build(ctx, key, step, q.level);
    case 'mystery': return mystery(ctx, key, step, q.level);
    case 'write': return write(ctx, key, step, q.level);
    case 'find': return false; // completed by walking there, see checkFind()
  }
}

/** How far from the neighbour a thing may stand and still be worth the walk. */
const ERRAND_REACH = 45;

/** The part of a practice step that can be done on foot: things standing in open ground, and grammar with short answers. */
function outdoors(q: Quest, step: Extract<Step, { type: 'practice' }>): Task[] {
  const open = openZones(save), [nx, nz] = SPOT_POS[npcById(q.npc).spot];
  const at = new Map(world.wordPositions().map((p) => [p.id, p]));
  const words = (step.words ?? []).flatMap((id) => {
    const p = at.get(id);
    return p && open.has(p.zone) && Math.hypot(p.x - nx, p.z - nz) < ERRAND_REACH ? [{ word: WORDS.find((w) => w.id === id)! }] : [];
  });
  const drills = (step.drills ?? []).flatMap((id) => { const d = DRILLS.find((x) => x.id === id)!; return fitsGround(d) ? [{ drill: d }] : []; });
  const walked = new Set(words.map((t) => t.word.id));
  // a word with nothing on the island to stand for it goes back into its sentence
  const gaps = (step.words ?? []).filter((id) => !walked.has(id)).map((id) => WORDS.find((w) => w.id === id)!).filter((w) => fitsGap(ctx, w)).map((w) => ({ gap: w }));
  return [...words, ...takeTurns<Task>(gaps, drills)];
}

/** steps whose indoor part is already behind the player, so leaving the outdoor part does not repeat it */
const indoorsDone = new Set<string>();

async function goOut(q: Quest, i: number, step: Extract<Step, { type: 'practice' }>, tasks: Task[]) {
  const npc = npcById(q.npc), title = `🎯 ${q.title.en}`, key = `${q.id}:${i}`;
  const next = () => { delete save.quest!.did; save.quest!.step = i + 1; void runQuest(q); };
  let intro: Node | undefined = h('div', {}, h('p', {}, h('b', {}, `${npc.name}: `), step.intro.en, speakButton(ctx, step.intro.en)), h('p', { class: 'vi' }, step.intro.vi));
  const outside = new Set(tasks.map(taskId));
  const indoors = [...(step.words ?? []), ...(step.drills ?? [])].filter((id) => !outside.has(id));
  if (indoors.length && !indoorsDone.has(key)) {
    if (!(await practice(ctx, title, indoors, { intro })).finished) return;
    indoorsDone.add(key);
    intro = undefined;
  }
  // what was answered before the panel was left is not asked again
  const did = save.quest?.did ?? [], all = tasks.length;
  tasks = tasks.filter((t) => !did.includes(taskId(t)));
  if (!tasks.length) return next();
  const shown = await prepare(ctx, title, tasks, intro);
  if (!shown) return;
  // another game must not go on under this one
  world.takeDrop(null);
  world.setCalling([]);
  endHunt();
  errands = [];
  if (placing) stopPlacing();
  world.setWordLabels(false);
  world.graceWisps(60);
  const finish = (done: boolean) => {
    activity = null;
    world.setWordLabels(true);
    if (done && save.quest?.id === q.id && save.quest.step === i) next(); else commit();
  };
  activity = outingActivity(ctx, npc, tasks, shown, {
    where: (id) => world.wordPositions().find((p) => p.id === id) ?? null,
    isAwake: (id) => save.awakened.includes(id),
    wake,
    lay: (labels) => world.layAnswers(labels),
    standing: () => world.answerAt(),
    redraw: () => drawTracker(),
    solved: (id) => { if (save.quest?.id === q.id) (save.quest.did ??= []).push(id); },
    inPanel: (ids) => { activity = null; world.setWordLabels(true); void practice(ctx, title, ids).then((r) => finish(r.finished)); },
    over: finish,
  }, all - tasks.length);
}

async function runQuest(q: Quest) {
  if (busy) return;
  busy++;
  try {
    if (save.quest?.id !== q.id) save.quest = { id: q.id, step: 0 };
    while (save.quest && save.quest.step < q.steps.length) {
      commit();
      const i = save.quest.step;
      const step = q.steps[i];
      if (step.type === 'find') {
        drawTracker();
        speak(ctx, step.instruction.en);
        toast(`🧭 ${step.instruction.en}`, 5000);
        return;
      }
      if (step.type === 'practice') {
        const tasks = outdoors(q, step);
        if (tasks.length) return void (await goOut(q, i, step, tasks));
      }
      const began = Date.now();
      if (!(await runStep(q, step, `q:${q.id}:${i}`))) return;
      // a step with an answer of its own is clean when it left no mistake behind; practice is counted word by word already
      if (step.type !== 'practice' && !(step.type === 'dialogue' && !step.choices)) {
        save.quest.graded = (save.quest.graded ?? 0) + 1;
        if (!save.errors.some((e) => e.at >= began && e.id.startsWith(`q:${q.id}:${i}`))) save.quest.clean = (save.quest.clean ?? 0) + 1;
      }
      save.quest.step = i + 1;
    }
    await finishQuest(q);
  } finally {
    busy--;
    commit();
  }
}

/** quests the player was already told are a climb, so the warning comes once */
const warned = new Set<string>();
/** a single band up is announced once for each level: said before every quest it stops being read */
const warnedLevels = new Set<string>();

/** Before a quest above the player's level: say so plainly and offer a short run-up. Nothing is locked. */
function offerQuest(q: Quest) {
  const mine = level(ctx), gap = stretch(q.level, mine);
  if (gap < 1 || warned.has(q.id) || save.quest?.id === q.id || (gap === 1 && warnedLevels.has(q.level))) return void runQuest(q);
  warned.add(q.id);
  warnedLevels.add(q.level);
  const ids = warmUp(q, save, WORDS, DRILLS, mine);
  const easier = QUESTS.find((x) => x.id !== q.id && stateOf(x) === 'available' && stretch(x.level, mine) < 1);
  const m = modal('⛰️ Việc này cao hơn mức của bạn');
  m.body.append(
    h('p', { class: 'prompt' }, `“${q.title.vi}” ở mức ${LEVEL_NAMES[q.level]}. Bạn đang luyện mức ${LEVEL_NAMES[mine]}, thấp hơn ${gap} bậc.`),
    h('p', {}, 'Bạn vẫn làm được và sai không mất gì. Luyện vài câu trước thì vào việc sẽ nhẹ hơn.'),
    easier ? h('p', { class: 'vi' }, `Việc vừa sức hơn đang chờ: “${easier.title.vi}” ở chỗ ${npcById(easier.npc).name}.`) : '',
    h('div', { class: 'row wrap' },
      ids.length ? h('button', { class: 'primary', onclick: async () => {
        m.close();
        const r = await practice(ctx, `🎯 Luyện trước: ${q.title.en}`, ids, { summary: true });
        commit();
        if (r.finished) void runQuest(q);
      } }, `🎯 Luyện ${ids.length} câu trước`) : '',
      h('button', { class: ids.length ? 'ghost' : 'primary', onclick: () => { m.close(); void runQuest(q); } }, 'Cứ làm luôn'),
      h('button', { class: 'ghost', onclick: () => m.close() }, 'Để sau')));
}

async function finishQuest(q: Quest) {
  const clean = save.quest?.clean ?? 0, graded = save.quest?.graded ?? 0;
  save.quest = null;
  save.questsDone.push(q.id);
  // guessing still gets through. A beginner is paid in full for finishing; from B1 on, part of the pay is for getting it right
  const share = graded && levelIndex(q.level) >= levelIndex('B1') ? Math.max(stretch(q.level, level(ctx)) >= 1 ? 0.5 : 0, 0.4 + 0.6 * (clean / graded)) : 1;
  const coins = Math.round(q.reward.coins * share), bonus = clean * 6;
  // all of it before the talk: a page reloaded while somebody speaks must not cost the player anything
  save.coins += coins + bonus;
  const xp = Math.round(q.reward.xp * share);
  save.xp += xp;
  if (q.reward.item) save.owned.push(q.reward.item);
  commit();
  await dialogue(ctx, npcById(q.npc), q.outro);
  // after the talk, so the fireworks are not hidden behind it
  sfx.awaken();
  world.burst(world.pos.x, 2.5, world.pos.z);
  if (q.id === 'q_last_letter') return ending();
  const n = save.questsDone.length;
  if (!save.name) await creator(ctx, applyLook, NPCS.find((n) => n.id === q.npc)?.name);
  save.guided = true;
  commit();
  const news = n === 1 ? ['📒 Mở thêm: Sổ tay (từ đã gặp) và Bản đồ.'] : n === 2 ? ['🎲 Mở thêm: Trò chơi, mỗi ngày một ván mới, và Cửa hàng để tiêu 🪙.'] : n === 3 ? ['🌱 Mở thêm: Vườn từ, Việc làm, Tai thính và Hôm nay.'] : [];
  const next = nextMain();
  const name = next && npcById(next.npc).name, shut = behind(next);
  await questDone(ctx, q, { coins, full: q.reward.coins, xp, clean, graded, bonus }, shut ? { text: `Đánh thức thêm ${wordsTo(shut, save.awakened.length, save.placed)} từ để mở ${ZONE_INFO[shut].vi}. Tới vật xám ở chỗ mũi tên.`, go: () => { drawTracker(); goThere(); } } : next ? { text: `Tới gặp ${name}: ${next.hookVi}`, go: () => { drawTracker(); goThere(); } } : null,
    levelIndex(save.placed ?? 'PreA1') >= 2 ? (n === 1 ? ['📒 Menu bên phải đã mở đủ: Sổ tay, Bản đồ, Trò chơi, Cửa hàng…'] : []) : news);
}

/** Closing the story deserves more than a toast: the whole island answers, then what was done. */
function ending() {
  save.endingSeen = true;
  commit();
  for (const z of openZones(save)) world.celebrate(z);
  world.party();
  sfx.quest();
  const m = modal('🌈 Đảo đã có tiếng nói trở lại');
  const words = new Set(save.awakened).size;
  m.body.append(
    h('p', { class: 'prompt' }, '“The island can speak again.”'),
    h('ul', { class: 'recap' },
      h('li', {}, `🎨 ${words} từ đã trở lại`),
      h('li', {}, `📜 ${save.questsDone.length} nhiệm vụ đã hoàn thành`),
      h('li', {}, `📄 ${save.pages.length} trang sách đã đọc`),
      h('li', {}, `📅 ${save.streak.days} ngày đã ghé đảo`)),
    h('p', {}, 'Truyện đã khép, nhưng từ ngữ vẫn cần được chăm: ôn ở Vườn từ, nhận việc làm thêm, sửa nốt biển hiệu.'),
    h('button', { class: 'primary', onclick: () => m.close() }, 'Ở lại đảo →'));
}

function checkErrand() {
  const e = errands[0];
  if (!e || busy) return;
  const [x, z] = SPOT_POS[e.spot];
  if (Math.hypot(world.pos.x - x, world.pos.z - z) > 6.5) return;
  errands.shift();
  toast('📦 Giao đúng nơi!');
  sfx.good();
  if (errands.length) nextErrand();
  else payShift(ctx, 30);
  commit();
}

/** When the current find step was first checked, so that its instruction can be read. */
let findSeen = { key: '', at: 0, thereAlready: false };

function checkFind() {
  const q = activeQuest();
  if (!q || busy || activity || hunt || placing) return;
  const step = q.steps[save.quest!.step];
  if (step?.type !== 'find') return;
  const [x, z] = SPOT_POS[step.spot];
  const there = Math.hypot(world.pos.x - x, world.pos.z - z) <= 6.5;
  const key = `${q.id}:${save.quest!.step}`;
  if (findSeen.key !== key) findSeen = { key, at: performance.now(), thereAlready: there };
  // standing on the spot when the task appears must not finish it before it can be read
  if (!there || (findSeen.thereAlready && performance.now() - findSeen.at < 3000)) return;
  save.quest!.step++;
  sfx.quest();
  world.setCarry(null);
  if (step.done) speak(ctx, step.done.en);
  toast(step.done ? `✨ ${step.done.en} · ${step.done.vi}` : '✨ Đúng chỗ rồi!', step.done ? 5000 : 2600);
  void runQuest(q);
}

// ---------- world interaction ----------

let near: Near | null = null;

async function interact() {
  if (!near || busy) return;
  const target = near;
  if (hunt && target.kind === 'word') return huntPick(target.id);
  if (target.kind === 'word' && activity?.touch?.(target.id)) return;
  if (target.kind === 'npc' && activity?.talk?.(target.id)) return void world.waveNpc(target.id);
  if (target.kind === 'garden') return garden(ctx);
  if (target.kind === 'arcade') return dailyBoard(ctx, beginActivity);
  if (target.kind === 'boat') return raceGame(ctx, world);
  if (target.kind === 'tower') return towerGame(ctx);
  if (target.kind === 'page') return readPage(ctx, PAGES.find((p) => p.id === target.id)!);
  if (target.kind === 'sign') return signAt(ctx, target.id, (r) => {
    if (!r?.whole) return;
    // every sign of a zone mended: the zone answers
    save.coins += 30;
    world.celebrate(r.zone);
    sfx.quest();
    toast(`🪧✨ Mọi biển ở ${ZONE_INFO[r.zone].vi} đã sáng lại! +30 🪙`, 6000);
    commit();
  });
  if (target.kind === 'momo') {
    today(ctx);
    firstToday(save.games, 'momo-retell');
    return retellGame(ctx);
  }
  if (target.kind === 'boss') return void (await bossFight(target.id as ZoneId));
  if (target.kind === 'word') return void (await wordOrb(target.id));

  const npc = npcById(target.id);
  world.waveNpc(npc.id);
  const active = activeQuest();
  if (active?.npc === npc.id && active.steps[save.quest!.step]?.type !== 'find') return runQuest(active);
  // the quest the tracker points at comes first: a strong player must not find the beginner's quest on top
  const pointed = nextMain()?.id;
  const offers = QUESTS.filter((q) => q.npc === npc.id && stateOf(q) === 'available').sort((a, b) => Number(b.id === pointed) - Number(a.id === pointed) || Number(b.main) - Number(a.main));
  // somebody new has come to be told what to do, not to choose from a list
  if (!save.questsDone.length && offers[0] && offers[0].id === pointed) return offerQuest(offers[0]);
  // sent off to find a place, they have come back to ask: the way is said again and shown
  if (active?.npc === npc.id) {
    const step = active.steps[save.quest!.step];
    if (step?.type === 'find') {
      findHint = `${active.id}:${save.quest!.step}`;
      speak(ctx, step.instruction.en);
      toast(`💬 ${step.instruction.en} (${step.instruction.vi})`, 4500);
      return drawTracker();
    }
  }
  speak(ctx, npc.greet.en);
  const m = modal(`${npc.name} · ${npc.roleVi}`);
  const draw = () => m.body.replaceChildren(
    h('div', { class: 'line' }, h('div', { class: 'en' }, speakButton(ctx, npc.greet.en), h('span', {}, npc.greet.en)), h('div', { class: 'vi' }, npc.greet.vi)),
    ...offers.map((q) => h('button', { class: 'option quest', onclick: () => {
      m.close();
      if (save.quest && save.quest.id !== q.id && !confirm('Bạn đang làm một nhiệm vụ khác. Bỏ dở để nhận nhiệm vụ này?')) return;
      offerQuest(q);
    } }, h('span', {}, `${q.main ? '❗' : '❔'} ${q.title.en}`), h('small', {}, `${q.title.vi} · ${LEVEL_NAMES[q.level]}${stretch(q.level, level(ctx)) >= 1 ? ' ⛰️' : ''} · 🪙 ${q.reward.coins}`))),
    ...(save.questsDone.length < 2 ? [] : gamesOf(ctx, npc.id)).map((g) => gameCard(ctx, g, m, beginActivity, draw)),
    friendEl(ctx, npc, () => m.close()),
    h('button', { class: 'ghost', onclick: async () => {
      m.close();
      const ids = reviewQueue(save, knownIds, 4);
      if (!ids.length) return toast('Hãy học vài từ trước đã nhé.');
      await practice(ctx, `💬 Trò chuyện ôn tập cùng ${npc.name}`, ids, { summary: true });
    } }, '💬 Ôn tập cùng nhau'),
  );
  draw();
}

function wake(id: string) {
  const word = WORDS.find((w) => w.id === id)!;
  const before = openZones(save), bossesBefore = bossZones();
  save.awakened.push(id);
  save.daily.awakened++;
  save.xp += 15;
  save.coins += 3;
  sfx.awaken();
  world.awaken(id);
  toast(`🎨 ${word.en} đã trở lại!`);
  for (const z of bossZones()) if (!bossesBefore.has(z)) toast(`⚔️ Sương Chúa đã xuất hiện ở ${ZONE_INFO[z].vi}!`, 5000);
  for (const z of openZones(save)) if (!before.has(z)) world.celebrate(z), sfx.quest(), toast(`🔓 Mở khu vực mới: ${ZONE_INFO[z].en} — ${ZONE_INFO[z].vi}`, 5000);
  if (!before.has('village') && openZones(save).has('village')) toast('🎲 Góc trò chơi có thêm trò mới ở Làng!', 5000);
}

/** Restore a grey word: meet it, prove you understood it, watch the colour return. */
let combo = 0;
let lastAwaken = -1e9;

async function wordOrb(id: string) {
  const word = WORDS.find((w) => w.id === id)!;
  busy++;
  try {
    if (save.awakened.includes(id)) {
      await practice(ctx, `🔁 ${word.icon}`, [id]);
      return;
    }
    let abandoned = false;
    // a small family of words is met together, then asked in turn: less repetitive, and each
    // question comes a little after its card instead of right under it
    const rest = WORDS.filter((w) => w.id !== id && w.zone === word.zone && !save.awakened.includes(w.id));
    // two families in three are checked out in the world instead of in the panel: hear a name, walk to the thing
    const outside = !activity && !hunt && !placing && !errands.length && save.awakened.length >= 2 && wakeRounds++ % 3 !== 2;
    const spots = new Map(world.wordPositions().map((p) => [p.id, p]));
    const far = (w: { id: string }) => Math.hypot(spots.get(w.id)!.x - spots.get(id)!.x, spots.get(w.id)!.z - spots.get(id)!.z);
    // walked to, the family is whatever stands closest; in the panel, whatever belongs together
    const family = [word, ...(outside ? rest.filter((w) => spots.has(w.id)).sort((a, b) => far(a) - far(b)) : [...rest.filter((w) => w.topic === word.topic), ...rest.filter((w) => w.topic !== word.topic)]).slice(0, 2)];
    if (outside && family.length >= 2) return void (await wakeOutside(family, id));
    if (extraWord()) family.push(...newWords(save, WORDS, 1));
    const m = modal(`🎨 Đánh thức ${family.length} từ`, { onClose: () => (abandoned = true) });
    const queue: { w: (typeof family)[number]; kind: 'listen' | 'spell' | 'recall'; missed: boolean }[] = [];
    // two cards, then their questions, then the third: each question still comes a little after
    // its card, and the first colour is back after half a minute instead of after three cards
    for (const group of [family.slice(0, 2), family.slice(2)]) {
      for (const w of group) {
        await Promise.race([learnCard(ctx, w.id, m.body), m.closed]);
        if (abandoned) return;
        // the checks rotate so that the tenth family does not feel like the first
        // up to A1 a word seen once is recognised, not spelled: letters come when it has been met a few times
        const kinds = ['listen', levelIndex(level(ctx)) > 1 && /^[a-z]{3,7}$/.test(w.en) ? 'spell' : 'recall', 'recall'] as const;
        queue.push({ w, kind: kinds[(save.awakened.length + family.indexOf(w)) % 3], missed: false });
      }
      while (queue.length) {
        const item = queue.shift()!;
        const ch = challengeFor(ctx, item.w.id, item.kind)!;
        const first = !save.cards[item.w.id];
        const r = await Promise.race([ask(ctx, ch, m.body), m.closed]);
        if (abandoned) return;
        // right after the card this is rehearsal, and after a miss it is not a clean recall
        if (r && (first || r.ok)) record(ctx, ch, { ...r, hinted: r.hinted || item.missed }, true);
        if (r?.ok) { if (item.w.zone) wake(item.w.id); else toast(`🎓 Từ đúng tầm: ${item.w.en} = ${item.w.vi}`); }
        // missed: asked again the other way round, not in the same words
        else queue.push({ ...item, missed: true, kind: item.kind === 'listen' ? 'recall' : 'listen' });
      }
    }
    m.close();
    chain();
  } finally {
    busy--;
    commit();
  }
}

function chain() {
  // on foot the next family is a walk away, so the chain is given longer
  combo = performance.now() - lastAwaken < 90000 ? combo + 1 : 1;
  lastAwaken = performance.now();
  if (combo > 1) {
    const bonus = Math.min(combo, 5);
    save.coins += bonus;
    toast(`🔥 Chuỗi ${combo}! +${bonus} 🪙 · đánh thức tiếp trong 90 giây để giữ chuỗi`);
    world.burst(world.pos.x, 3, world.pos.z);
  }
}

let wakeRounds = 0;
/** Words such as I, have, go stand nowhere on the island: they come along with the things, for beginners every other time and never at the very start. */
const extraWord = () => { const at = levelIndex(level(ctx)); return at >= levelIndex('B1') || (at <= 1 && save.awakened.length >= 5 && wakeRounds % 2 === 0); };

/** No panel: the player walks up to each thing to meet it, then each name is said and they go to the right one. */
async function wakeOutside(family: Word[], first: string) {
  let abandoned = false;
  // strong players keep their one word at their own level, asked in a panel since it has no thing to walk to
  const extra = extraWord() ? newWords(save, WORDS, 1)[0] : undefined;
  if (extra) {
    const m = modal(levelIndex(level(ctx)) <= 1 ? '💬 Một từ hay dùng' : '🎓 Một từ đúng tầm của bạn', { onClose: () => (abandoned = true) });
    await Promise.race([learnCard(ctx, extra.id, m.body), m.closed]);
    if (abandoned) return;
    const ch = challengeFor(ctx, extra.id, 'recall')!;
    const r = await Promise.race([ask(ctx, ch, m.body), m.closed]);
    if (abandoned) return;
    if (r) record(ctx, ch, r, true);
    if (r?.ok) toast(`🎓 Từ đúng tầm: ${extra.en} = ${extra.vi}`);
    m.close();
  }
  world.setCalling(family.map((w) => w.id));
  world.graceWisps(60);
  activity = wakeActivity(ctx, family, {
    wake,
    isAwake: (id) => save.awakened.includes(id),
    where: (id) => world.wordPositions().find((p) => p.id === id) ?? null,
    redraw: () => drawTracker(),
    over: (woken) => {
      activity = null;
      world.setCalling([]);
      if (woken === family.length) chain();
      commit();
    },
  }, first);
  toast('👋 Đi tới từng vật đang nhún nhảy để làm quen, rồi nghe gọi tên.', 5000);
  drawTracker();
}

let wispTurns = 0;

async function encounter(zone: ZoneId) {
  // never in the middle of something else
  if (busy || hunt || activity || placing || errands.length || save.questsDone.length < (levelIndex(save.placed ?? 'PreA1') >= 2 ? 1 : 3)) return;
  const ids = reviewQueue(save, knownIds, 4);
  if (ids.length < 2) return;
  // every other wisp is met on foot: it hides the names of three things nearby, and the player finds them by ear
  const near = wispTurns++ % 2 === 0 ? huntTargets(world.wordPositions(), world.pos) : null;
  if (near) {
    const due = new Set(dueIds(save.cards));
    const three = [...near.filter((id) => due.has(id)), ...near.filter((id) => !due.has(id))].slice(0, 3);
    hunt = { queue: three, total: three.length, missed: false, right: 0 };
    huntFor = zone;
    world.setWordLabels(false);
    world.graceWisps(90);
    sfx.wisp();
    toast('👻 Đốm Sương giấu tên các vật quanh đây! Nghe rồi tìm đúng vật để xua nó đi.', 5000);
    drawTracker();
    sayHunt();
    return;
  }
  busy++;
  sfx.wisp();
  const r = await practice(ctx, '👻 Đốm Sương chặn đường!', ids, {
    intro: h('div', {}, h('div', { class: 'big-icon' }, '👻'), h('p', {}, 'Đốm Sương đang cố xoá trí nhớ của bạn. Nhớ lại đúng để xua nó đi!')),
    summary: true,
  });
  busy--;
  if (r.finished && r.total && r.right / r.total >= 0.5) {
    save.daily.wisps++;
    save.coins += 8;
    world.calmWisps(zone, 150);
    sfx.coin();
    toast('👻 Đốm Sương tan biến · +8 🪙');
  } else toast('Đốm Sương lảng đi… nó sẽ quay lại.');
  commit();
}

// ---------- input ----------

const keys = new Set<string>();
const joy: MoveInput = { x: 0, y: 0 };
const move = (): MoveInput => {
  const has = (...k: string[]) => Number(k.some((x) => keys.has(x)));
  const x = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft') + joy.x;
  const y = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown') + joy.y;
  return { x, y };
};
const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');
addEventListener('keydown', (e) => {
  if (world.frozen || typing()) return;
  keys.add(e.code);
  if (e.code === 'KeyE' && !e.repeat) void interact();
});
addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());

const pointers = new Map<number, { x: number; y: number }>();
canvas.addEventListener('pointerdown', (e) => { pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  const prev = pointers.get(e.pointerId);
  if (!prev) return;
  const others = [...pointers].filter(([id]) => id !== e.pointerId);
  if (others.length) {
    const o = others[0][1];
    world.zoom((Math.hypot(prev.x - o.x, prev.y - o.y) - Math.hypot(e.clientX - o.x, e.clientY - o.y)) * 0.05);
  } else world.orbit(e.clientX - prev.x, e.clientY - prev.y);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
});
// a short press that barely moves is "walk there"; anything longer is turning the camera
let tap: { x: number; y: number; at: number } | null = null;
canvas.addEventListener('pointerdown', (e) => { tap = pointers.size === 1 && e.button === 0 ? { x: e.clientX, y: e.clientY, at: performance.now() } : null; });
canvas.addEventListener('pointerup', (e) => {
  if (tap && performance.now() - tap.at < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10) world.walkTo(e.clientX, e.clientY);
  tap = null;
});
for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, (e) => pointers.delete((e as PointerEvent).pointerId));
canvas.addEventListener('wheel', (e) => { e.preventDefault(); world.zoom(e.deltaY * 0.012); }, { passive: false });

let stickId: number | null = null;
const knob = stick.firstElementChild as HTMLElement;
const moveStick = (e: PointerEvent) => {
  if (e.pointerId !== stickId) return;
  const r = stick.getBoundingClientRect();
  let x = (e.clientX - r.x - r.width / 2) / (r.width / 2);
  let y = (e.clientY - r.y - r.height / 2) / (r.height / 2);
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  joy.x = x;
  joy.y = -y;
  knob.style.transform = `translate(${x * 36}px, ${y * 36}px)`;
};
const endStick = () => { stickId = null; joy.x = joy.y = 0; knob.style.transform = ''; };
stick.addEventListener('pointerdown', (e) => { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); moveStick(e); });
stick.addEventListener('pointermove', moveStick);
stick.addEventListener('pointerup', endStick);
stick.addEventListener('pointercancel', endStick);

addEventListener('resize', () => world.resize());
onModalChange((open) => {
  world.frozen = open;
  hud.classList.toggle('behind', open);
  if (open) { keys.clear(); endStick(); }
  else world.graceWisps(8);
});

// ---------- passers-by ----------

/** NPCs say something as you walk past: listening practice that costs no click. */
const bark = h('div', { class: 'bark', hidden: true });
hud.append(bark);
const lastBark = new Map<string, number>();
let barkTimer = 0;

let nextSpill = 0;
/** Every few minutes, when nothing else is going on, somebody nearby needs a quick hand. */
function chance(now: number) {
  if (!nextSpill) nextSpill = now + 150_000;
  if (now < nextSpill || world.frozen || busy || activity || hunt || placing || errands.length || save.quest || save.questsDone.length < (levelIndex(level(ctx)) <= 1 ? 4 : 2)) return;
  const close = world.npcPositions().filter((n) => Math.hypot(n.x - world.pos.x, n.z - world.pos.z) < 16)[0];
  if (!close) return;
  nextSpill = now + 240_000 + Math.random() * 180_000;
  startSpill(npcById(close.id).name);
}

function startSpill(name: string) {
  bark.hidden = true;
  const spill = newSpill(ctx);
  if (!world.spill(spill.drops)) return;
  world.graceWisps(40);
  activity = spillActivity(ctx, name, spill, world, [world.pos.x, world.pos.z], (coins) => {
    activity = null;
    save.coins += coins;
    if (coins) world.burst(world.pos.x, 1.5, world.pos.z);
    commit();
    drawTracker();
  });
  drawTracker();
}
tracker.addEventListener('redraw', () => drawTracker());

function chatter(now: number) {
  // small talk must not cover what a game is asking the player to listen to
  if (activity && !bark.hidden) bark.hidden = true;
  // a beginner on an errand has one sentence to listen to already
  if ((save.quest && levelIndex(level(ctx)) <= 1) || world.frozen || !bark.hidden || activity || hunt || placing || errands.length || !save.guided) return;
  const close = world.npcPositions().find((n) => Math.hypot(n.x - world.pos.x, n.z - world.pos.z) < 7 && now - (lastBark.get(n.id) ?? -1e9) > 45000);
  const set = close && CHATTER.find((c) => c.npc === close.id);
  if (!close || !set) return;
  lastBark.set(close.id, now);
  const lines = world.raining ? set.rain : world.night > 0.6 ? set.night : set.day;
  const line = lines[Math.floor(Math.random() * lines.length)];
  const vi = h('div', { class: 'vi', hidden: viMode(ctx) !== 'show' }, line.vi);
  bark.replaceChildren(h('b', {}, npcById(close.id).name), ' ', speakButton(ctx, line.en), ' ', line.en,
    vi.hidden ? h('button', { class: 'ghost small', onclick: () => (vi.hidden = false) }, 'VI') : '', vi);
  bark.hidden = false;
  speak(ctx, line.en);
  clearTimeout(barkTimer);
  barkTimer = window.setTimeout(() => (bark.hidden = true), 7000);
}

// ---------- loop ----------

let last = performance.now();
let sinceSave = 0;
let idle = { x: 0, z: 0, since: 0 };
// a slow machine gets a lighter picture by itself (not under automation, where rendering is in software)
let slowFor = 0;
/** where the player stood when the game began, to see that they have found out how to walk */
let from: { x: number; z: number } | null = null, moved = false;
const coarse = matchMedia('(pointer: coarse)');
function guide(dt: number) {
  seek(dt);
  from ??= { x: world.pos.x, z: world.pos.z };
  if (!moved && Math.hypot(world.pos.x - from.x, world.pos.z - from.z) > 2) moved = true;
  aim.update(world.frozen || placing ? null : world.aim(), covers());
  const quest = activeQuest(), step = quest?.steps[save.quest!.step], next = quest ? null : nextOnce();
  const target = !world.target ? null : step?.type === 'find' ? (/^Đi tới ([^.!?]+)\.$/.exec(step.instruction.vi)?.[1] ?? 'chỗ cần tới') : next ? npcById(next.npc).name : 'chỗ cần tới';
  const says = save.guided || world.frozen ? null : momoSays({ moved, touch: coarse.matches, button: near && (!world.target || Math.hypot(world.target[0] - world.pos.x, world.target[1] - world.pos.z) < 5.5) ? prompt.textContent : null, target, metres: 0, walking: world.walking, choosing: !!world.answerPositions().length });
  momo.say(says?.text ?? null);
  prompt.classList.toggle('glow', says?.glow === 'button');
  tracker.classList.toggle('glow-go', says?.glow === 'go');
}
/** `nextMain` looks through every quest: once a second is enough for a line of help */
let nextSeen: Quest | null = null, nextAt = 0;
const nextOnce = () => { if (last > nextAt) { nextAt = last + 1000; nextSeen = nextMain(); } return nextSeen; };
function watchSpeed(seconds: number) {
  if (save.settings.quality !== 'high' || navigator.webdriver || document.hidden || !started) return;
  slowFor = seconds > 1 / 26 ? slowFor + seconds : Math.max(0, slowFor - seconds);
  if (slowFor < 6) return;
  save.settings.quality = 'low';
  world.lighten();
  persist(save);
  toast('🐢 Máy hơi chậm nên mình chuyển đồ họa sang “Nhẹ máy”. Đổi lại được trong Cài đặt.', 6000);
}

function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  watchSpeed(Math.min(0.5, (now - last) / 1000));
  last = now;
  world.update(dt, move());
  if (started) {
    near = world.frozen ? null : world.near();
    // standing about with nothing near: Momo asks for a story, once a day
    const still = Math.hypot(world.pos.x - idle.x, world.pos.z - idle.z) < 0.05;
    if (!still) idle = { x: world.pos.x, z: world.pos.z, since: now };
    if (!near && !world.frozen && still && now - idle.since > 4000 && !busy && !activity && !hunt && !placing && !errands.length && save.questsDone.length >= 2 && !(save.games.day === dayKey() && save.games.tried.includes('momo-retell'))) near = { kind: 'momo', id: 'momo' };
    // during a hunt an object wins over a passer-by standing next to it
    if (near && (hunt || activity?.wants) && near.kind !== 'word') {
      const d = (w: { x: number; z: number }) => Math.hypot(w.x - world.pos.x, w.z - world.pos.z);
      const word = world.wordPositions().filter((w) => d(w) < w.reach && (hunt || activity?.wants?.(w.id))).sort((x, y) => d(x) - d(y))[0];
      if (word) near = { kind: 'word', id: word.id };
    }
    // standing by the thing asked for, or the one the arrow points at, with another at the elbow: the button means that one
    if (near?.kind === 'word' && activity) {
      const asked = activity.asks?.(), id = asked && 'word' in asked ? asked.word : null, t = world.target;
      const meant = world.wordPositions().find((w) => (w.id === id || (!id && t && w.x === t[0] && w.z === t[1])) && Math.hypot(w.x - world.pos.x, w.z - world.pos.z) < w.reach);
      if (meant) near = { kind: 'word', id: meant.id };
    }
    // the race, the games and the signs do not call out while something else is going on, nor to somebody on their first errands
    if (near && !['npc', 'word'].includes(near.kind) && (activity || hunt || errands.length || placing || (save.questsDone.length < 2 && levelIndex(save.placed ?? 'PreA1') < 2))) near = null;
    prompt.hidden = !near;
    if (near) {
      const label = near.kind === 'npc' ? `💬 Nói chuyện với ${npcById(near.id).name}`
        : near.kind === 'garden' ? '🌱 Vào Vườn từ'
        : near.kind === 'arcade' ? '🎲 Góc trò chơi'
        : near.kind === 'boat' ? '🚤 Đua thuyền'
        : near.kind === 'tower' ? '🏰 Leo Tháp Sương'
        : near.kind === 'boss' ? '⚔️ Đấu Sương Chúa'
        : near.kind === 'page' ? '📄 Nhặt trang sách'
        : near.kind === 'sign' ? '🪧 Sửa biển này'
        : near.kind === 'momo' ? '🦜 Momo muốn nghe bạn kể chuyện'
        : activity?.label?.(near.id) ?? (hunt || activity?.wants?.(near.id) ? `🎯 Chọn vật này ${WORDS.find((w) => w.id === near!.id)?.icon ?? ''}`
          : save.awakened.includes(near.id) ? `🔁 Ôn “${WORDS.find((w) => w.id === near!.id)!.en}”`
          : '🎨 Đánh thức');
      if (prompt.textContent !== label) prompt.textContent = label;
    }
    guide(dt);
    checkFind();
    checkErrand();
    checkPlacing();
    if (activity && !busy) activity.tick?.(world.pos.x, world.pos.z);
    chance(now);
    chatter(now);
    soundscape(now);
    if (!document.hidden) save.playSeconds += dt;
    if ((sinceSave += dt) > 5) {
      sinceSave = 0;
      save.pos = [world.pos.x, world.pos.z];
      persist(save);
    }
  }
  world.render();
  requestAnimationFrame(frame);
}

world.onBlocked = (z) => toast(`🔒 ${ZONE_INFO[z].vi}: đánh thức thêm ${wordsTo(z, save.awakened.length, save.placed)} từ để mở.`);
world.onWisp = (z) => void encounter(z);
world.addNpcs(NPCS);
world.addWords(WORDS, new Set(save.awakened));
world.addSigns(POSTS.map((p) => ({ id: p.sign.id, zone: p.zone, broken: p.sign.wrong, right: p.sign.options[p.sign.answer] })), new Set(save.signs));
applyLook();
world.setZones(openZones(save), zoneSaturation(WORDS, new Set(save.awakened)));
world.teleport(save.pos[0], save.pos[1]);
requestAnimationFrame(frame);

/** Players placed high skip the early chapters, so tell them what happened there. */
function storySoFar() {
  const m = modal('📖 Hòn đảo bạn vừa đặt chân tới');
  const lines = [
    { en: 'A strange fog has taken the words from this island.', vi: 'Một màn sương lạ đã lấy mất từ ngữ của hòn đảo.' },
    { en: 'Old Nana remembers a girl called Wren who loved honey cake.', vi: 'Bà Nana nhớ một cô bé tên Wren rất thích bánh mật ong.' },
    { en: 'Wren had a big sister, and something happened between them.', vi: 'Wren có một người chị, và giữa hai người đã xảy ra chuyện gì đó.' },
  ];
  m.body.append(...lines.map((l) => lineEl(ctx, l, undefined, true)), h('p', { class: 'hint' }, 'Bạn mới tới, nên đây là những gì dân đảo kể lại.'), h('button', { class: 'primary', onclick: () => m.close() }, 'Lên đảo →'));
}

function begin() {
  document.body.classList.toggle('big-text', save.settings.bigText);
  started = true;
  claim(() => {
    const m = modal('Đảo đang mở ở một tab khác', { closable: false });
    m.body.append(h('p', {}, 'Để không mất tiến trình, mỗi lúc chỉ chơi ở một tab. Tab này đã dừng.'), h('button', { class: 'primary', onclick: () => location.reload() }, 'Chơi ở tab này'));
  });
  hud.hidden = false;
  world.graceWisps(120);
  // one panel at a time
  if (!halfPlayed()) welcomeBack();
  commit();
  // the first person to talk to stands in front of the camera, not behind it
  if (!save.questsDone.length && world.target) world.face(world.target[0], world.target[1]);
}

/** The page was closed in the middle of a game on the island: the same round is one press away. */
function halfPlayed(): boolean {
  today(ctx);
  const id = save.games.rounds.walk?.[0] as GameId | undefined;
  delete save.games.rounds.walk;
  if (!id || !ABOUT[id]) return false;
  const m = modal('👋 Bạn đang chơi dở một trò');
  m.body.append(h('p', { class: 'prompt' }, ABOUT[id].name), h('p', {}, 'Ván đó vẫn còn. Chơi tiếp chỗ đang dở, hay để lúc khác?'),
    h('div', { class: 'row wrap' }, h('button', { class: 'primary', onclick: () => { m.close(); walkAgain(ctx, id, beginActivity); } }, 'Chơi ván đó →'), h('button', { class: 'ghost', onclick: m.close }, 'Để lúc khác')));
  return true;
}

/** After a day or more away: a short, friendly way back in. Nothing is lost by having been gone. */
function welcomeBack() {
  const last = save.streak.last;
  if (!last || last === dayKey()) return;
  const due = reviewQueue(save, knownIds, 5);
  const fog = foggyZone(save, dayKey());
  const m = modal('👋 Chào mừng bạn trở lại!');
  m.body.append(
    lineEl(ctx, { en: 'Welcome back! The island missed you.', vi: 'Mừng bạn quay lại! Cả đảo nhớ bạn đấy.' }),
    h('p', {}, due.length ? 'Vài từ đang chờ được tưới. Ôn một chút rồi đi chơi tiếp nhé?' : 'Đi một vòng xem hôm nay có gì mới nhé.'),
    // every reason to stay today, in one place
    h('ul', { class: 'recap' },
      save.quest ? h('li', {}, `📜 Đang làm dở: ${activeQuest()?.title.vi}`) : '',
      h('li', {}, `🎲 Trò hôm nay: ${picksOf(ctx, dayKey()).map((g) => g.name).join(', ')} · chơi 3 trò +25 🪙`),
      fog ? h('li', {}, `🌫️ Sương quay lại ${ZONE_INFO[fog].vi}`) : '',
      storyOver(save) ? (save.afterDay !== dayKey() && save.afterLetter < LETTER_AFTER.length ? h('li', {}, '🕊️ Wren có câu thư mới (📅 Hôm nay)') : '')
        : h('li', {}, '✉️ Lá thư có thêm nét chữ (📅 Hôm nay)')),
    h('div', { class: 'row' },
      due.length ? h('button', { class: 'primary', onclick: () => { m.close(); void practice(ctx, '🌱 Tưới lại từ cũ', due, { summary: true }); } }, `Ôn ${due.length} mục`) : '',
      h('button', { class: due.length ? 'ghost' : 'primary', onclick: () => { m.close(); dailyBoard(ctx, beginActivity); } }, '🎲 Chơi trò hôm nay'),
      h('button', { class: 'ghost', onclick: () => m.close() }, 'Để sau')),
  );
}

let nextSound = 0;
function soundscape(now: number) {
  if (!started || document.hidden || now < nextSound) return;
  nextSound = now + 3500 + Math.random() * 5000;
  ambience(zoneAt(world.pos.x, world.pos.z), world.night > 0.6, world.raining);
}

titleScreen(ctx, !!stored?.placed, async () => {
  Object.assign(save, newSave(), { settings: save.settings });
  await placementTest(ctx);
  world.teleport(save.pos[0], save.pos[1]);
  begin();
  if (levelIndex(save.placed ?? 'PreA1') >= levelIndex('B1')) storySoFar();
}, () => {
  // another tab may have played on since this one was opened
  const now = load();
  if (now) Object.assign(save, now);
  world.teleport(save.pos[0], save.pos[1]);
  applyLook();
  begin();
  if (save.questsDone.includes('q_last_letter') && !save.endingSeen) ending();
});

addEventListener('pagehide', () => { if (started) { save.pos = [world.pos.x, world.pos.z]; persist(save); } });
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  void navigator.serviceWorker.register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then((r) => r.active?.postMessage({ cache: [location.href, ...performance.getEntriesByType('resource').map((e) => e.name)] }));
}
if (import.meta.env.DEV) Object.assign(window, { __game: { world, save, commit, runQuest, bossFight, startErrands, startSpill, offerQuest, POSTS, encounter, level: () => level(ctx), activity: () => activity, hunt: () => hunt, busy: () => busy, QUESTS, WORDS, SPOT_POS } });
