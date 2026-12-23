import type { Card } from 'ts-fsrs';
import { dayKey } from './util';
import { OLD_STEPS, QUEST_LAYOUT } from '../content/quest-layout';
import { QUESTS } from '../content/quests';
import { LEVELS, type Level, type Skill } from '../content/types';
import type { RaceBest } from '../game/race';

export const SAVE_VERSION = 1;
const KEY = 'echo-isle-save';

export interface Evidence { level: Level; ok: boolean; }
export interface ErrorNote { id: string; point: string; given: string; expected: string; at: number; count: number; }

export interface SaveData {
  v: number;
  created: number;
  name: string;
  look: { skin: string; hair: string; top: string; bottom: string; hat: string };
  pos: [number, number];
  /** Level the player tested into; null until the arrival test is done. */
  placed: Level | null;
  cards: Record<string, Card>;
  evidence: Record<Skill, Evidence[]>;
  errors: ErrorNote[];
  awakened: string[];
  questsDone: string[];
  /** `clean` of the `graded` steps so far were done without a mistake: the quest pays a little for each */
  quest: { id: string; step: number; clean?: number; graded?: number; /** tasks of this step already answered */ did?: string[] } | null;
  /** which split of the quests into steps `quest.step` counts in */
  questLayout: number;
  coins: number;
  xp: number;
  owned: string[];
  badges: string[];
  pages: string[];
  /** day key of the last time the returning fog was beaten */
  fogDay: string;
  /** how many sentences of the letter have been cleared of fog */
  letter: number;
  /** Wren's second letter, after the story: sentences read and the day the last one was */
  afterLetter: number;
  afterDay: string;
  /** answers given at least a day after the previous one: the only honest sign of remembering */
  recall: { gapDays: number; ok: boolean }[];
  /** word ids bought as decorations for the yard by the harbor */
  yard: string[];
  /** kinds of question each word has been answered correctly in */
  passed: Record<string, string[]>;
  /** games each word has been used correctly in, unaided: knowing it in one setting is not yet owning it */
  uses: Record<string, string[]>;
  /** paid shifts ever worked */
  shifts: number;
  daily: { day: string; reviews: number; awakened: number; wisps: number; claimed: boolean; jobs: number };
  streak: { last: string; days: number };
  /** daily games finished on `day`, and how many days had at least one */
  games: { day: string; done: string[]; stamps: number; /** items already answered today */ tried: string[]; /** words drawn for each game today, so reopening gives the same round */ rounds: Record<string, string[]>; /** games whose rules have been read */ known: string[] };
  settings: { music: number; sfx: number; voiceRate: number; viHints: 'auto' | 'always' | 'never'; quality: 'high' | 'low'; mic: boolean; bigText: boolean; /** the player has been asked once whether to turn the microphone on */ micAsked: boolean };
  playSeconds: number;
  /** the island diary: one answered question a day */
  journal: { day: string; q: string; a: string }[];
  /** the echo race: runs sailed and the best finished one of each kind (game/race.ts) */
  race: { runs: number; best: Record<string, RaceBest> };
  /** the fog tower: climbs started and the highest floor reached */
  tower: { runs: number; best: number };
  /** games played for each islander, and the ids of their stories already heard */
  friends: { games: Record<string, number>; read: string[] };
  /** ids of the island's signs that have been mended */
  signs: string[];
  /** the first steps have been shown, or the player turned the guide off */
  guided: boolean;
  /** the last scene of the story has been watched to its end */
  endingSeen: boolean;
}

export function newSave(): SaveData {
  return {
    v: SAVE_VERSION,
    created: Date.now(),
    name: '',
    look: { skin: '#f2c49b', hair: '#3b2a20', top: '#e8684a', bottom: '#3d5a80', hat: 'none' },
    pos: [0, 58],
    placed: null,
    cards: {},
    evidence: { listening: [], speaking: [], reading: [], writing: [], vocabulary: [], grammar: [] },
    errors: [],
    awakened: [],
    questsDone: [],
    quest: null,
    questLayout: QUEST_LAYOUT,
    coins: 0,
    xp: 0,
    owned: [],
    badges: [],
    pages: [],
    fogDay: '',
    letter: 0,
    afterLetter: 0,
    afterDay: '',
    recall: [],
    yard: [],
    passed: {},
    uses: {},
    shifts: 0,
    daily: { day: dayKey(), reviews: 0, awakened: 0, wisps: 0, claimed: false, jobs: 0 },
    streak: { last: '', days: 0 },
    games: { day: '', done: [], stamps: 0, tried: [], rounds: {}, known: [] },
    settings: { music: 0.35, sfx: 0.7, voiceRate: 0.9, viHints: 'auto', quality: 'high', mic: false, bigText: false, micAsked: false },
    playSeconds: 0,
    journal: [],
    race: { runs: 0, best: {} },
    tower: { runs: 0, best: 0 },
    friends: { games: {}, read: [] },
    signs: [],
    guided: false,
    endingSeen: false,
  };
}

/** Accept anything that was once a save; fill in fields added later. Returns null if unusable. */
export function migrate(raw: unknown): SaveData | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<SaveData>;
  if (typeof r.v !== 'number' || r.v > SAVE_VERSION) return null;
  const base = newSave();
  const out: SaveData = {
    ...base,
    ...r,
    look: { ...base.look, ...r.look },
    evidence: { ...base.evidence, ...r.evidence },
    daily: { ...base.daily, ...r.daily },
    streak: { ...base.streak, ...r.streak },
    games: { ...base.games, ...r.games },
    race: { ...base.race, ...r.race },
    friends: { games: { ...r.friends?.games }, read: Array.isArray(r.friends?.read) ? r.friends.read : [] },
    tower: { runs: Number(r.tower?.runs) || 0, best: Number(r.tower?.best) || 0 },
    settings: { ...base.settings, ...r.settings },
  };
  // a damaged or hand-edited file must not leave a field the game cannot read
  const kind = (v: unknown) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);
  const fix = out as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(base)) {
    if (v !== null && v !== undefined && kind(fix[k]) !== kind(v)) fix[k] = v;
  }
  // saves from before the guide: whoever has done anything knows how to walk
  if (r.guided === undefined) out.guided = out.questsDone.length > 0 || out.awakened.length > 0;
  if (r.endingSeen === undefined) out.endingSeen = out.questsDone.includes('q_last_letter');
  for (const k of Object.keys(base.evidence) as Skill[]) out.evidence[k] = Array.isArray(out.evidence[k]) ? out.evidence[k].filter((e) => e && LEVELS.includes(e.level)) : [];
  if (out.placed !== null && !LEVELS.includes(out.placed)) out.placed = 'PreA1';
  if (!Array.isArray(out.pos) || !out.pos.every(Number.isFinite) || Math.hypot(...out.pos) > 86) out.pos = base.pos;
  out.signs = out.signs.filter((id) => typeof id === 'string');
  out.journal = out.journal.filter((e) => e && typeof e.day === 'string' && typeof e.q === 'string' && typeof e.a === 'string');
  if (typeof out.race.runs !== 'number') out.race.runs = 0;
  out.race.best = Object.fromEntries(Object.entries(out.race.best ?? {}).filter(([, b]) => b && typeof b.ms === 'number' && typeof b.stars === 'number' && Array.isArray(b.splits)));
  // a quest left half done keeps its place when its steps are split differently
  if (out.quest && typeof out.quest.id !== 'string') out.quest = null;
  const quest = out.quest && QUESTS.find((q) => q.id === out.quest!.id);
  if (out.quest && quest) {
    let step = out.quest.step;
    const moved = r.questLayout === QUEST_LAYOUT ? undefined : OLD_STEPS[quest.id];
    if (moved) step = moved[step] ?? 0;
    // a step that does not exist starts the quest again rather than handing out its reward
    if (!Number.isInteger(step) || step < 0 || step >= quest.steps.length) step = 0;
    out.quest = { id: quest.id, step, clean: Number(out.quest.clean) || 0, graded: Number(out.quest.graded) || 0, ...(step === out.quest.step && Array.isArray(out.quest.did) ? { did: out.quest.did.filter((x) => typeof x === 'string') } : {}) };
  }
  out.questLayout = QUEST_LAYOUT;
  // JSON turns Date into string; FSRS needs Date back.
  for (const [id, c] of Object.entries(out.cards)) {
    // one unreadable card must not cost the player all the others
    if (!c || typeof c !== 'object' || Number.isNaN(new Date(c.due).getTime())) { delete out.cards[id]; continue; }
    c.due = new Date(c.due);
    if (c.last_review) c.last_review = new Date(c.last_review);
  }
  return out;
}

/** A save that could not be read is kept here, so that starting again does not destroy it. */
export const BACKUP = `${KEY}-backup`;

export function load(): SaveData | null {
  let s: string | null = null;
  try {
    s = localStorage.getItem(KEY);
    const data = s ? migrate(JSON.parse(s)) : null;
    if (s && !data) localStorage.setItem(BACKUP, s);
    return data;
  } catch {
    try { if (s) localStorage.setItem(BACKUP, s); } catch { /* no room: nothing more can be done */ }
    return null;
  }
}

/** the unreadable save found at the start, if any */
export const damaged = () => { try { return localStorage.getItem(KEY) !== null && localStorage.getItem(BACKUP) === localStorage.getItem(KEY) ? localStorage.getItem(BACKUP) : null; } catch { return null; } };

// ---- one tab at a time: an older tab must not write its old progress over the newer one's ----
const OWNER = `${KEY}-tab`;
const me = `${Date.now()}-${Math.random()}`;
let claimed = false;

/** This tab is the one being played. `onLost` is called once when another tab takes over. */
export function claim(onLost: () => void) {
  claimed = true;
  try { localStorage.setItem(OWNER, me); } catch { /* storage closed: persist() reports it */ }
  addEventListener('storage', (e) => { if (e.key === OWNER && e.newValue !== me && claimed) { claimed = false; replaced = true; onLost(); } });
}

let replaced = false;

/** Write an imported save and block every later write, so the game still running cannot overwrite it before the reload. */
export function replaceSave(data: SaveData): boolean {
  const ok = persist(data);
  replaced = ok;
  return ok;
}

export function persist(data: SaveData): boolean {
  if (replaced) return false;
  try {
    if (claimed && localStorage.getItem(OWNER) !== me) return false;
    localStorage.setItem(KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function wipe() {
  localStorage.removeItem(KEY);
}
