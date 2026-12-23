/**
 * The echo race: the course, the boat and the questions, with no graphics and no save file.
 *
 * The boat lives in track coordinates: `s` is how far it has come along the loop, `lat` how far it
 * is to the right of the middle. The loop bends by itself, so letting go of the helm never means
 * running aground; steering is only ever about where in the channel to be.
 */
import type { Level, Skill, Word } from '../content/types';
import { clamp, lerp } from '../core/util';
import { blank, distractors } from '../learning/challenge';
import { levelIndex } from '../learning/proficiency';
import { shuffled } from './daily';

// ---------- the loop round the island ----------

export const LAPS = 2;
/** half the width of the channel */
export const HALF = 10;

const SAMPLES = 900;
const START = Math.PI / 2 + 0.16; // just past the pier
// swings widest past the sea stacks and the whale off the lighthouse, and clear of the ship by the pier
const radius = (a: number) => 116 + 5.5 * Math.sin(3 * a + 3.88) + 3.5 * Math.sin(5 * a + 5.42);

const loop = (() => {
  const at = (i: number) => {
    const a = START + (i / SAMPLES) * Math.PI * 2, r = radius(a);
    return [Math.cos(a) * r, Math.sin(a) * r] as const;
  };
  const pts = Array.from({ length: SAMPLES + 1 }, (_, i) => at(i));
  const far = [0];
  for (let i = 1; i <= SAMPLES; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, far };
})();

export const LOOP = loop.far[SAMPLES];
export const TOTAL = LOOP * LAPS;

export interface TrackPoint { x: number; z: number; /** direction of travel */ tx: number; tz: number; /** bend, positive to the right */ k: number; }

const rough = (s: number): [number, number] => {
  const d = ((s % LOOP) + LOOP) % LOOP;
  let lo = 0, hi = SAMPLES;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (loop.far[m] <= d) lo = m; else hi = m; }
  const t = (d - loop.far[lo]) / (loop.far[hi] - loop.far[lo]);
  return [lerp(loop.pts[lo][0], loop.pts[hi][0], t), lerp(loop.pts[lo][1], loop.pts[hi][1], t)];
};

export function trackAt(s: number): TrackPoint {
  const e = 2.5;
  const [x, z] = rough(s), [ax, az] = rough(s - e), [bx, bz] = rough(s + e);
  const ux = x - ax, uz = z - az, vx = bx - x, vz = bz - z;
  const len = Math.hypot(bx - ax, bz - az) || 1;
  return { x, z, tx: (bx - ax) / len, tz: (bz - az) / len, k: Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz) / e };
}

/** World position of a point `lat` to the right of the middle. */
export function place(s: number, lat: number): [number, number] {
  const p = trackAt(s);
  return [p.x - p.tz * lat, p.z + p.tx * lat];
}

// ---------- levels ----------

export type Band = 'picture' | 'word' | 'sentence';
export const bandOf = (lv: Level): Band => (levelIndex(lv) <= 0 ? 'picture' : levelIndex(lv) <= 2 ? 'word' : 'sentence');

export interface BandRules {
  gates: number;
  /** cruising speed at the start and at the end of the race */
  slow: number; fast: number;
  /** seconds between hearing the question and reaching the gate */
  lead: number;
  /** the first gates have two ways through, the rest three */
  twoWay: number;
  /** seconds: a star for being faster than `par`, the race is over at `limit` */
  par: number; limit: number;
}
export const BANDS: Record<Band, BandRules> = {
  picture: { gates: 12, slow: 12.5, fast: 16, lead: 5, twoWay: 4, par: 106, limit: 190 },
  word: { gates: 13, slow: 13, fast: 17.5, lead: 5, twoWay: 2, par: 100, limit: 140 },
  sentence: { gates: 11, slow: 13, fast: 17.5, lead: 6.2, twoWay: 1, par: 100, limit: 140 },
};

export const gateAt = (band: Band, i: number) => ((i + 1) * TOTAL) / (BANDS[band].gates + 0.6);
/** gates in the trial run before the first race: enough to feel the helm, over in half a minute */
export const TRIAL_GATES = 3;
/** right gates it takes to be paid, just over half: a boat nobody steers gets a third to a half of them by luck */
export const paidFrom = (band: Band) => Math.floor(BANDS[band].gates / 2) + 1;
export const waysAt = (band: Band, i: number) => (i < BANDS[band].twoWay ? 2 : 3);
/** Which way through a gate a boat at `lat` is heading for; 0 is on the left. */
export const wayOf = (lat: number, ways: number) => clamp(Math.floor(((lat + HALF) / (2 * HALF)) * ways), 0, ways - 1);
export const wayMiddle = (way: number, ways: number) => -HALF + ((way + 0.5) * 2 * HALF) / ways;

// ---------- questions ----------

export interface Choice { id: string; label: string; icon: string; ok: boolean; }
export interface Question {
  word: Word;
  /** picture/sense: what does it mean; look: which spelling was it; gap: the word missing on screen */
  kind: 'picture' | 'sense' | 'look' | 'gap';
  /** what is said aloud; '' on a machine with no English voice */
  say: string;
  /** what must be read on the screen, if anything */
  text: string;
  task: string;
  choices: Choice[];
  skill: Skill;
}

/** Words a kind of race can use at all. */
export const usable = (band: Band) => (w: Word): boolean =>
  // “left” on a gate would read as a road sign, and so would a pointing hand; two clock faces an hour apart look the same from a boat
  !['left', 'right'].includes(w.en) && (
  band === 'picture' ? !!w.icon && !/[👆👇👈👉⬅➡⬆⬇🕐-🕧]/u.test(w.icon)
    : band === 'word' ? w.en.length <= 16 && w.vi.length <= 24
      : w.en.length <= 18 && w.ex.length <= 72 && !!blank(w.ex, w.en));

/** How easily two words are mistaken for each other by ear or eye: 0 nothing alike, 1 the same. */
export function likeness(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  const close = 1 - row[b.length] / Math.max(a.length, b.length);
  return close + (a[0] === b[0] ? 0.15 : 0) + (a.at(-1) === b.at(-1) ? 0.05 : 0);
}

const meanings = (w: Word) => w.vi.toLowerCase().split(/[,;/]/).map((x) => x.trim());

export function makeQuestion(word: Word, words: readonly Word[], band: Band, ways: number, index: number, voice: boolean, rand: () => number): Question {
  const fit = usable(band);
  const mine = meanings(word);
  const others = distractors(word, words.filter((w) => fit(w) && Math.abs(levelIndex(w.level) - levelIndex(word.level)) <= 2), 400, rand)
    .filter((w) => !meanings(w).some((m) => mine.includes(m)) && (band !== 'picture' || w.icon !== word.icon));
  let kind: Question['kind'] = band === 'picture' ? 'picture' : band === 'word' ? (index % 2 ? 'sense' : 'look') : index % 2 ? 'sense' : 'gap';
  // read instead of heard, picking the same spelling would be a matching game
  if (!voice && kind === 'look') kind = 'sense';
  // spelling and hearing are tested against look-alikes, meaning against words of the same family
  const ranked = kind === 'look' || kind === 'gap'
    // a word of the same family would fit the gap as well (a lugubrious moan, a sonorous moan)
    ? others.filter((w) => kind === 'look' || w.topic !== word.topic).map((w) => ({ w, k: likeness(word.en, w.en) + rand() * 0.12 })).sort((a, b) => b.k - a.k).map((x) => x.w)
    // abstract words of one family are often near-synonyms (regret, remorse), and a sentence may name a second thing
    : band === 'sentence' ? others.filter((w) => w.topic !== word.topic && !blank(word.ex, w.en)) : others;
  const wrong: Word[] = [];
  for (const w of ranked) {
    if (wrong.length === ways - 1) break;
    // the choices must not share a meaning between themselves either
    if (!wrong.some((o) => o.icon === w.icon && kind === 'picture') && !wrong.some((o) => meanings(o).some((m) => meanings(w).includes(m)))) wrong.push(w);
  }
  const label = (w: Word) => (kind === 'picture' ? '' : kind === 'sense' ? w.vi : w.en);
  const icon = (w: Word) => (kind === 'picture' ? w.icon : '');
  const gap = blank(word.ex, word.en) ?? word.ex;
  return {
    word, kind,
    say: !voice ? '' : band === 'sentence' ? word.ex : word.en,
    text: kind === 'gap' ? (voice ? gap : `${gap} (${word.exVi})`) : voice ? '' : band === 'sentence' ? word.ex : word.en,
    task: kind === 'gap' ? 'Từ nào ở chỗ trống?' : kind === 'look' ? 'Bạn nghe thấy từ nào?'
      : band === 'sentence' ? 'Câu này có nhắc tới…' : kind === 'picture' ? (voice ? 'Nghe, lái tới hình đúng' : 'Đọc, lái tới hình đúng') : 'Nghĩa là gì?',
    choices: shuffled([{ id: word.id, label: label(word), icon: icon(word), ok: true }, ...wrong.map((w) => ({ id: w.id, label: label(w), icon: icon(w), ok: false }))], rand),
    skill: voice ? 'listening' : 'reading',
  };
}

// ---------- things in the water ----------

export interface Thing { kind: 'rock' | 'pearl' | 'ramp'; s: number; lat: number; r: number; /** pearls over a ramp hang in the air */ y: number; gone?: boolean; }

/** Rocks, pearls and swells between the gates. The run up to every gate is left clear. */
export function makeCourse(band: Band, rand: () => number): Thing[] {
  const out: Thing[] = [];
  const n = BANDS[band].gates;
  for (let i = 0; i <= n; i++) {
    const from = (i ? gateAt(band, i - 1) : 0) + 20, to = (i < n ? gateAt(band, i) : TOTAL) - 34;
    const len = to - from, side = rand() < 0.5 ? -1 : 1, late = i / n;
    const lat = side * (3.2 + rand() * 2.4);
    const pick = i === 0 ? 0 : i % 3;
    if (pick === 2) {
      // a swell to jump from, with pearls along the flight
      const s = from + len * 0.3;
      out.push({ kind: 'ramp', s, lat, r: 3.4, y: 0 });
      for (let k = 0; k < 4; k++) out.push({ kind: 'pearl', s: s + 6 + k * 4.2, lat, r: 1.9, y: 1.7 + Math.sin(((k + 0.7) / 4.4) * Math.PI) * 1.5 });
      out.push({ kind: 'rock', s: s + 11, lat: -lat * 0.9, r: 1.7, y: 0 });
    } else {
      // a weaving line of pearls, each rock just off the line
      for (let k = 0; k < 6; k++) {
        const t = k / 5;
        out.push({ kind: 'pearl', s: from + len * (0.08 + t * 0.6), lat: lat * Math.cos(t * Math.PI * (pick ? 1 : 1.5)), r: 1.7, y: 0.5 });
      }
      const rocks = i === 0 ? 1 : late > 0.55 ? 3 : 2;
      for (let k = 0; k < rocks; k++) {
        const t = (k + 0.7) / (rocks + 0.4);
        const line = lat * Math.cos(((t * 0.92) / 0.6) * 0.6 * Math.PI * (pick ? 1 : 1.5));
        const off = line > 0 ? -1 : 1;
        out.push({ kind: 'rock', s: from + len * (0.08 + t * 0.6), lat: clamp(line + off * (4.6 + rand() * 1.6), -HALF + 1, HALF - 1), r: 1.5 + rand() * 0.5, y: 0 });
      }
    }
  }
  return out.sort((a, b) => a.s - b.s);
}

// ---------- the race itself ----------

export interface Helm { /** -1 left … 1 right */ steer: number; brake: boolean; turbo: boolean; }
export interface Boat {
  s: number; lat: number; /** speed along the water */ v: number;
  /** where the bow points, relative to the channel; positive to the right */ yaw: number;
  /** sideways speed: lags behind the bow, which is what makes it feel like water */ slide: number;
  helm: number; y: number; vy: number;
  /** seconds of push left from a right gate, and of drag from a wrong one */ boost: number; drag: number;
  /** 0…1, filled by pearls */ turbo: number; turboOn: boolean;
  /** seconds during which another rock cannot hit */ safe: number;
}
export type RaceEvent =
  | { type: 'ask'; question: Question }
  | { type: 'gate'; index: number; question: Question; way: number; ok: boolean; streak: number; again: boolean; /** wrong by less than a boat's width: a slip of the helm, not of the ear */ close: boolean; delta: number | null }
  | { type: 'pearl' | 'rock' | 'edge' | 'jump' | 'land' | 'lap' | 'finish' | 'timeout' };

export interface RaceResult { finished: boolean; ms: number; right: number; gates: number; stars: number; splits: number[]; missed: Word[]; }
/** the best finished run of one band: kept in the save, drawn as a ghost */
export interface RaceBest { ms: number; stars: number; splits: number[]; }

export interface RaceOptions { words: readonly Word[]; pool: readonly Word[]; band: Band; voice: boolean; rand?: () => number; best?: RaceBest | null;
  /** the trial run: three gates, no rocks, no clock, and pearls that lead to the first right way */
  trial?: boolean; }

const RIGHT_SHARE = 0.75;

export class Race {
  readonly rules: BandRules;
  readonly course: Thing[];
  readonly gates: number;
  /** how far there is to go */
  readonly length: number;
  readonly boat: Boat = { s: -6, lat: 0, v: 0, yaw: 0, slide: 0, helm: 0, y: 0, vy: 0, boost: 0, drag: 0, turbo: 0.35, turboOn: false, safe: 0 };
  time = 0;
  /** the next gate */
  gate = 0;
  right = 0;
  streak = 0;
  over = false;
  finished = false;
  readonly splits: number[] = [];
  /** asked for the gate ahead; null until it is announced */
  question: Question | null = null;
  private again = false;
  private queue: Word[];
  private retry: { word: Word; from: number }[] = [];
  readonly missed: Word[] = [];
  private rand: () => number;
  private lapped = 1;

  constructor(readonly opts: RaceOptions) {
    this.rand = opts.rand ?? Math.random;
    this.rules = BANDS[opts.band];
    this.gates = opts.trial ? TRIAL_GATES : this.rules.gates;
    this.length = opts.trial ? gateAt(opts.band, TRIAL_GATES - 1) + 32 : TOTAL;
    this.course = makeCourse(opts.band, this.rand).filter((t) => !opts.trial || (t.kind === 'pearl' && t.y < 1 && t.s > gateAt(opts.band, 0) && t.s < this.length));
    this.queue = [...opts.words];
  }

  get gateS() { return this.gate < this.gates ? gateAt(this.opts.band, this.gate) : this.length; }
  get ways() { return this.opts.trial ? 2 : waysAt(this.opts.band, this.gate); }
  get cruise() { return lerp(this.rules.slow, this.rules.fast, clamp(this.boat.s / TOTAL, 0, 1)); }

  /** Where the best run was at this moment. */
  ghost(time = this.time): number | null {
    const best = this.opts.best;
    if (!best || best.splits.length !== this.rules.gates) return null;
    let t0 = 0, s0 = 0;
    for (let i = 0; i <= best.splits.length; i++) {
      const t1 = i < best.splits.length ? best.splits[i] / 1000 : best.ms / 1000;
      const s1 = i < best.splits.length ? gateAt(this.opts.band, i) : TOTAL;
      if (time < t1) return lerp(s0, s1, (time - t0) / Math.max(0.01, t1 - t0));
      t0 = t1; s0 = s1;
    }
    return TOTAL + (time - t0) * 12;
  }

  private ask(): Question {
    // a missed word comes back two gates later, while it can still be put right
    const back = this.retry.findIndex((r) => r.from <= this.gate);
    this.again = back >= 0;
    const word = back >= 0 ? this.retry.splice(back, 1)[0].word : this.queue.shift() ?? this.opts.words[Math.floor(this.rand() * this.opts.words.length)];
    this.question = makeQuestion(word, this.opts.pool, this.opts.band, this.ways, this.gate, this.opts.voice, this.rand);
    if (this.opts.trial && !this.gate) {
      const to = wayMiddle(this.question.choices.findIndex((c) => c.ok), this.ways), from = this.boat.s + 14, len = this.gateS - 3 - from;
      for (let k = 0; k < 9; k++) this.course.push({ kind: 'pearl', s: from + (len * k) / 8, lat: to * Math.min(1, k / 4), r: 1.7, y: 0.5 });
      this.course.sort((a, b) => a.s - b.s);
    }
    return this.question;
  }

  step(dt: number, helm: Helm): RaceEvent[] {
    const out: RaceEvent[] = [];
    const b = this.boat;
    if (this.over) {
      // past the line the boat runs on and settles
      b.v *= Math.exp(-dt * 0.7);
      b.s += b.v * dt;
      b.y = Math.max(0, b.y - dt * 4);
      b.helm = b.boost = b.drag = b.safe = 0;
      b.turboOn = false;
      b.yaw *= Math.exp(-dt * 3);
      return out;
    }
    this.time += dt;
    const flying = b.y > 0.05;

    // ----- speed -----
    b.turboOn = helm.turbo && b.turbo > 0 && !helm.brake;
    if (b.turboOn) b.turbo = Math.max(0, b.turbo - dt * 0.42);
    b.boost = Math.max(0, b.boost - dt);
    b.drag = Math.max(0, b.drag - dt);
    b.safe = Math.max(0, b.safe - dt);
    const want = this.cruise * (1 + (b.boost ? 0.42 : 0) + (b.turboOn ? 0.4 : 0)) * (b.drag ? 0.52 : 1) * (helm.brake ? 0.5 : 1);
    if (!flying) b.v += (want - b.v) * Math.min(1, dt * (want > b.v ? (b.boost || b.turboOn ? 3 : 1.5) : helm.brake || b.drag ? 2.6 : 0.9));

    // ----- helm: the bow answers quickly, the hull follows a little later -----
    b.helm += (clamp(helm.steer, -1, 1) - b.helm) * Math.min(1, dt * 10);
    const grip = flying ? 0.25 : 1;
    b.yaw += (b.helm * (helm.brake ? 0.85 : 0.66) - b.yaw) * Math.min(1, dt * 5.5 * grip);
    const k = trackAt(b.s).k;
    // bends push the boat outwards: enough to feel, never enough to need fighting
    b.slide += (b.v * Math.sin(b.yaw) - k * b.v * b.v * 0.16 - b.slide) * Math.min(1, dt * 5.5 * grip);
    b.lat += b.slide * dt;
    if (Math.abs(b.lat) > HALF - 0.6) {
      const hard = Math.abs(b.slide) > 4;
      b.lat = Math.sign(b.lat) * (HALF - 0.6);
      b.slide *= -0.45;
      if (hard) { b.v *= 0.86; b.yaw *= -0.3; out.push({ type: 'edge' }); }
    }

    const before = b.s;
    b.s += (b.v * Math.cos(b.yaw) * dt) / (1 - k * b.lat);

    // ----- jumps -----
    if (flying || b.vy > 0) {
      b.vy -= 13 * dt;
      b.y += b.vy * dt;
      if (b.y <= 0) { b.y = 0; b.vy = 0; out.push({ type: 'land' }); }
    }

    // ----- rocks, pearls, swells -----
    for (const t of this.course) {
      if (t.gone || t.s < before - 4) continue;
      if (t.s > b.s + 4) break;
      const across = Math.abs(t.lat - b.lat);
      if (t.kind === 'ramp') {
        if (before <= t.s && b.s > t.s && across < t.r && b.y < 0.3) {
          b.vy = 5.2 + b.v * 0.09;
          b.y = 0.06;
          out.push({ type: 'jump' });
        }
        continue;
      }
      if (Math.hypot(t.s - b.s, t.lat - b.lat) > t.r + (t.kind === 'rock' ? 0.8 : 1)) continue;
      if (t.kind === 'pearl') {
        if (Math.abs(t.y - b.y) > 2.2) continue;
        t.gone = true;
        b.turbo = Math.min(1, b.turbo + 0.09);
        out.push({ type: 'pearl' });
      } else if (!b.safe && b.y < 1.1) {
        b.safe = 1.1;
        b.v *= 0.42;
        b.boost = 0;
        b.slide = (b.lat >= t.lat ? 1 : -1) * 7;
        out.push({ type: 'rock' });
      }
    }

    // ----- gates -----
    if (this.gate < this.gates) {
      if (!this.question && this.gateS - b.s < Math.max(this.cruise, b.v) * this.rules.lead) out.push({ type: 'ask', question: this.ask() });
      if (b.s >= this.gateS) {
        const q = this.question ?? this.ask();
        const way = wayOf(b.lat, this.ways), ok = q.choices[way].ok;
        const ms = Math.round(this.time * 1000);
        const old = this.opts.best?.splits.length === this.rules.gates ? this.opts.best.splits[this.gate] : null;
        this.splits.push(ms);
        if (ok) {
          this.right++;
          this.streak++;
          b.boost = 1.5 + Math.min(4, this.streak) * 0.25;
          b.turbo = Math.min(1, b.turbo + 0.1);
        } else {
          this.streak = 0;
          b.boost = 0;
          b.drag = 2.4;
          b.turbo = Math.max(0, b.turbo - 0.1);
          if (!this.missed.includes(q.word)) this.missed.push(q.word);
          if (!this.again) this.retry.push({ word: q.word, from: this.gate + 2 });
        }
        out.push({ type: 'gate', index: this.gate, question: q, way, ok, streak: this.streak, again: this.again, close: !ok && [-1.4, 1.4].some((d) => q.choices[wayOf(b.lat + d, this.ways)].ok), delta: old === null ? null : ms - old });
        this.gate++;
        this.question = null;
      }
    }

    if (b.s >= LOOP * this.lapped && this.lapped < LAPS) { this.lapped++; out.push({ type: 'lap' }); }
    if (b.s >= this.length) { this.over = this.finished = true; out.push({ type: 'finish' }); }
    else if (this.time >= this.rules.limit && !this.opts.trial) { this.over = true; out.push({ type: 'timeout' }); }
    return out;
  }

  result(): RaceResult {
    const ms = Math.round(this.time * 1000);
    return { finished: this.finished, ms, right: this.right, gates: this.gates, stars: starsFor(this.opts.band, this.finished, ms, this.right), splits: [...this.splits], missed: [...this.missed] };
  }
}

/** One star for reaching the finish, one for listening well, one for speed. */
export const goals = (band: Band, finished: boolean, ms: number, right: number) => ({
  home: finished,
  ears: finished && right >= rightNeeded(band),
  // a fast boat that did not listen has not raced well
  speed: finished && ms <= BANDS[band].par * 1000 && right >= paidFrom(band),
});
export const rightNeeded = (band: Band) => Math.ceil(BANDS[band].gates * RIGHT_SHARE);
export const starsFor = (band: Band, finished: boolean, ms: number, right: number) =>
  Object.values(goals(band, finished, ms, right)).filter(Boolean).length;

/** Keep a finished run if it is faster; stars are kept as the most ever earned. True for a new record. */
export function keepBest(best: Record<string, RaceBest>, band: Band, r: RaceResult): boolean {
  if (!r.finished) return false;
  const old = best[band];
  const faster = !old || r.ms < old.ms;
  best[band] = { ...(faster ? { ms: r.ms, splits: r.splits } : { ms: old.ms, splits: old.splits }), stars: Math.max(old?.stars ?? 0, r.stars) };
  return faster;
}
