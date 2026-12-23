import { describe, expect, it } from 'vitest';
import { WORDS } from '../src/content/words';
import { mulberry32 } from '../src/core/util';
import { migrate, newSave } from '../src/core/save';
import { pickWords } from '../src/learning/pick';
import { coastRadius } from '../src/world/scenery';
import {
  BANDS, bandOf, gateAt, HALF, keepBest, LOOP, makeCourse, makeQuestion, paidFrom, place, Race, TOTAL, TRIAL_GATES, trackAt, usable, wayMiddle, wayOf, waysAt, type Band, type Helm, type RaceEvent,
} from '../src/game/race';

const LEVEL = { picture: 'PreA1', word: 'A2', sentence: 'B1' } as const;
const bands = Object.keys(BANDS) as Band[];

/** Sails a whole race: `aim` chooses the way through each gate, `dodge` looks out for rocks and pearls. */
function sail(band: Band, seed: number, opts: { right?: (i: number) => boolean; helmsman?: boolean; dodge?: boolean; turbo?: boolean; dt?: number } = {}) {
  const { right = () => true, helmsman = true, dodge = true, turbo = false, dt = 1 / 30 } = opts;
  const rand = mulberry32(seed);
  const words = pickWords(newSave(), WORDS, LEVEL[band], BANDS[band].gates, { fit: usable(band), rand });
  const race = new Race({ words, pool: WORDS, band, voice: true, rand });
  const events: RaceEvent[] = [];
  while (!race.over) {
    const b = race.boat;
    let goal = 0;
    const thing = race.course.find((t) => t.s > b.s && t.s < b.s + 16 && !t.gone && t.kind !== 'ramp');
    if (race.question && race.gateS - b.s < 32) goal = wayMiddle(race.question.choices.findIndex((c) => c.ok === right(race.gate)), race.ways);
    else if (dodge && thing) goal = thing.kind === 'pearl' ? thing.lat : thing.lat > 0 ? thing.lat - 5 : thing.lat + 5;
    const helm: Helm = { steer: helmsman ? Math.max(-1, Math.min(1, (goal - b.lat) / 2.5)) : 0, brake: false, turbo: turbo && b.turbo > 0.3 };
    events.push(...race.step(dt, helm));
  }
  return { race, events, r: race.result() };
}

describe('the course', () => {
  it('is a closed loop in deep water, wide of the shore and the pier', () => {
    const [x0, z0] = place(0, 0), [x1, z1] = place(LOOP, 0);
    expect(Math.hypot(x1 - x0, z1 - z0)).toBeLessThan(0.01);
    for (let s = 0; s < LOOP; s += 3) {
      for (const lat of [-HALF, HALF]) {
        const [x, z] = place(s, lat);
        expect(Math.hypot(x, z), `s=${s}`).toBeGreaterThan(coastRadius(Math.atan2(z, x)) + 3);
      }
      // sharp enough to feel, never so sharp that the inner edge folds over itself
      expect(Math.abs(trackAt(s).k) * HALF).toBeLessThan(0.6);
    }
  });

  it('passes the sea stacks, the whale and the ship at a distance', () => {
    // [x, z, how far it reaches], from landmarks.ts and critters.ts
    for (const [x, z, r] of [[60, -74, 9], [67, -66, 6], [47, -84, 7], [72, -70, 10], [-17, 93, 9]]) {
      let near = Infinity;
      for (let s = 0; s < LOOP; s += 2) { const [px, pz] = place(s, HALF); near = Math.min(near, Math.hypot(px - x, pz - z)); }
      expect(near, `${x},${z}`).toBeGreaterThan(r);
    }
  });

  it('puts right on the right hand', () => {
    const p = trackAt(50), [x, z] = place(50, 1);
    expect((x - p.x) * -p.tz + (z - p.z) * p.tx).toBeCloseTo(1);
    // sailing clockwise seen from above, so the island lies to starboard
    expect(Math.hypot(...place(50, 5))).toBeLessThan(Math.hypot(...place(50, -5)));
  });

  it('leaves the run up to every gate clear and always a way past the rocks', () => {
    for (const band of bands) for (let seed = 1; seed < 40; seed++) {
      const course = makeCourse(band, mulberry32(seed));
      for (let i = 0; i < BANDS[band].gates; i++) expect(course.filter((t) => t.s > gateAt(band, i) - 30 && t.s < gateAt(band, i) + 12)).toEqual([]);
      for (const t of course) expect(Math.abs(t.lat) - (t.kind === 'ramp' ? 0 : 1)).toBeLessThan(HALF);
      const rocks = course.filter((t) => t.kind === 'rock');
      for (const a of rocks) {
        const row = rocks.filter((b) => Math.abs(b.s - a.s) < 5).sort((p, q) => p.lat - q.lat);
        const edges = [-HALF, ...row.flatMap((t) => [t.lat - t.r, t.lat + t.r]), HALF];
        let gap = 0;
        for (let i = 0; i < edges.length; i += 2) gap = Math.max(gap, edges[i + 1] - edges[i]);
        expect(gap).toBeGreaterThan(4);
      }
    }
  });

  it('splits a gate into equal ways from left to right', () => {
    for (const n of [2, 3]) for (let w = 0; w < n; w++) expect(wayOf(wayMiddle(w, n), n)).toBe(w);
    expect(wayOf(-99, 3)).toBe(0);
    expect(wayOf(99, 3)).toBe(2);
  });
});

describe('questions', () => {
  it('have one right answer, no twins, and enough words at every level', () => {
    for (const lv of ['PreA1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const) {
      const band = bandOf(lv), rand = mulberry32(7);
      const words = pickWords(newSave(), WORDS, lv, BANDS[band].gates, { fit: usable(band), rand });
      expect(words).toHaveLength(BANDS[band].gates);
      for (const voice of [true, false]) words.forEach((w, i) => {
        const ways = waysAt(band, i), q = makeQuestion(w, WORDS, band, ways, i, voice, rand);
        expect(q.choices, w.en).toHaveLength(ways);
        expect(q.choices.filter((c) => c.ok).map((c) => c.id)).toEqual([w.id]);
        expect(new Set(q.choices.map((c) => c.label + c.icon)).size, w.en).toBe(ways);
        expect(q.skill).toBe(voice ? 'listening' : 'reading');
        // without a voice there is always something to read, and it never contains the answer as spelled on a buoy
        expect(voice ? q.say : q.text).toBeTruthy();
        if (q.kind === 'gap' || !voice) for (const c of q.choices) if (c.ok && c.label) expect(q.text.replace(/\(.*\)$/, '').toLowerCase().split(/[^a-z]+/)).not.toContain(c.label.toLowerCase());
      });
    }
  });

  it('asks beginners with pictures only', () => {
    const w = WORDS.find((x) => x.en === 'apple')!;
    const q = makeQuestion(w, WORDS, 'picture', 3, 0, true, mulberry32(1));
    expect(q.choices.every((c) => c.icon && !c.label)).toBe(true);
    expect(q.say).toBe('apple');
    expect(q.text).toBe('');
  });

  it('never offers a second meaning that the sentence also names, nor one from the same family', () => {
    const list = WORDS.filter((w) => usable('sentence')(w) && ['B1', 'B2'].includes(w.level));
    for (const w of list.slice(0, 60)) for (const c of makeQuestion(w, WORDS, 'sentence', 3, 1, true, mulberry32(3)).choices.filter((x) => !x.ok)) {
      const other = WORDS.find((x) => x.id === c.id)!;
      expect(other.topic, `${w.en} / ${other.en}`).not.toBe(w.topic);
      expect(` ${w.ex.toLowerCase().replace(/[^a-z]+/g, ' ')} `).not.toContain(` ${other.en.toLowerCase()} `);
    }
  });

  it('leaves out words of the same family where one is missing from a sentence', () => {
    const list = WORDS.filter((w) => usable('sentence')(w) && ['B2', 'C1', 'C2'].includes(w.level));
    for (const w of list) {
      const q = makeQuestion(w, WORDS, 'sentence', 3, 0, true, mulberry32(5));
      expect(q.kind).toBe('gap');
      expect(q.choices, w.en).toHaveLength(3);
      for (const c of q.choices) if (!c.ok) expect(WORDS.find((x) => x.id === c.id)!.topic, `${w.en} / ${c.label}`).not.toBe(w.topic);
    }
  });

  it('sets look-alikes against each other when spelling is asked', () => {
    const w = WORDS.find((x) => x.en === 'ship') ?? WORDS.find((x) => x.en === 'boat')!;
    const q = makeQuestion(w, WORDS, 'word', 3, 0, true, mulberry32(1));
    expect(q.kind).toBe('look');
    const shared = q.choices.filter((c) => !c.ok && [...c.label].some((ch) => w.en.includes(ch)));
    expect(shared).toHaveLength(2);
  });
});

describe('sailing', () => {
  it('takes 90 to 150 seconds and a good round earns three stars', () => {
    for (const band of bands) for (const seed of [1, 2, 3]) {
      const { r, events } = sail(band, seed);
      expect(r.finished).toBe(true);
      expect(r.right).toBe(r.gates);
      expect(r.ms / 1000, band).toBeGreaterThan(80);
      expect(r.ms / 1000, band).toBeLessThan(BANDS[band].par);
      expect(r.stars).toBe(3);
      expect(events.filter((e) => e.type === 'lap')).toHaveLength(1);
    }
  });

  it('is slower with wrong gates, and an untended boat runs out of time or stars', () => {
    for (const band of bands) {
      const good = sail(band, 5).r, bad = sail(band, 5, { right: () => false }).r;
      expect(bad.ms).toBeGreaterThan(good.ms + 12000);
      expect(bad.stars).toBeLessThanOrEqual(1);
      expect(sail(band, 5, { helmsman: false }).r.stars).toBeLessThanOrEqual(1);
    }
  });

  it('is not paid for when nobody is at the helm', () => {
    // beginners’ first gates have two ways, so luck alone gets further there; it must still fall short nearly always
    for (const band of bands) {
      let paid = 0;
      for (let seed = 1; seed <= 40; seed++) { const { r } = sail(band, seed, { helmsman: false }); if (r.finished && r.right >= paidFrom(band)) paid++; }
      expect(paid, band).toBeLessThanOrEqual(12);
      expect(sail(band, 3).r.right).toBeGreaterThanOrEqual(paidFrom(band));
    }
  });

  it('has a trial run: three gates, no rocks, no clock, and pearls to the first right way', () => {
    for (const band of bands) {
      const rand = mulberry32(9);
      const race = new Race({ words: WORDS.filter(usable(band)).slice(0, 13), pool: WORDS, band, voice: true, rand, trial: true });
      expect(race.course.every((t) => t.kind === 'pearl')).toBe(true);
      let led = false;
      while (!race.over && race.time < 400) {
        for (const e of race.step(1 / 30, { steer: 0, brake: race.time < 200, turbo: false })) {
          if (e.type !== 'ask') continue;
          expect(e.question.choices).toHaveLength(2);
          const last = race.course.filter((t) => t.s < race.gateS).at(-1)!;
          if (!race.gate) led = e.question.choices[wayOf(last.lat, 2)].ok;
        }
      }
      expect(led).toBe(true);
      const r = race.result();
      expect(r.finished).toBe(true);
      expect(r.gates).toBe(TRIAL_GATES);
      expect(r.splits).toHaveLength(TRIAL_GATES);
    }
  });

  it('brings a missed word back once, two gates later', () => {
    const { events, race } = sail('word', 3, { right: (i) => i !== 1 });
    const gates = events.filter((e) => e.type === 'gate');
    const id = gates[1].question.word.id;
    expect(gates[1].ok).toBe(false);
    expect(gates[3].question.word.id).toBe(id);
    expect(gates[3].again).toBe(true);
    expect(gates.filter((g) => g.question.word.id === id)).toHaveLength(2);
    expect(race.missed.map((w) => w.id)).toEqual([id]);
  });

  it('asks each question well before its gate', () => {
    for (const band of bands) {
      const rand = mulberry32(2);
      const race = new Race({ words: WORDS.filter(usable(band)).slice(0, 13), pool: WORDS, band, voice: true, rand });
      let asked = 0;
      while (!race.over) for (const e of race.step(1 / 30, { steer: 0, brake: false, turbo: true })) {
        if (e.type === 'ask') asked = race.time;
        if (e.type === 'gate') expect(race.time - asked).toBeGreaterThan(BANDS[band].lead * 0.62);
      }
    }
  });

  it('goes much the same at 20 and at 60 frames a second', () => {
    const slow = sail('word', 4, { dt: 1 / 20 }).r, fast = sail('word', 4, { dt: 1 / 60 }).r;
    expect(Math.abs(slow.ms - fast.ms)).toBeLessThan(4000);
  });

  it('turbo is worth collecting pearls for', () => {
    expect(sail('picture', 6, { turbo: true }).r.ms).toBeLessThan(sail('picture', 6).r.ms - 3000);
  });
});

describe('records', () => {
  it('keep the fastest finished run and the most stars', () => {
    const best = {};
    const run = (ms: number, stars: number, finished = true) => ({ finished, ms, stars, right: 1, gates: 2, splits: [ms / 2, ms], missed: [] });
    expect(keepBest(best, 'word', run(9000, 3, false))).toBe(false);
    expect(best).toEqual({});
    expect(keepBest(best, 'word', run(9000, 3))).toBe(true);
    expect(keepBest(best, 'word', run(8000, 1))).toBe(true);
    expect(keepBest(best, 'word', run(9500, 2))).toBe(false);
    expect(best).toEqual({ word: { ms: 8000, stars: 3, splits: [4000, 8000] } });
  });

  it('draw a ghost that passes each gate when the best run did', () => {
    const { r } = sail('word', 1);
    const race = new Race({ words: WORDS.slice(0, 13), pool: WORDS, band: 'word', voice: true, best: { ms: r.ms, stars: 3, splits: r.splits } });
    expect(race.ghost(0)).toBe(0);
    expect(race.ghost(r.splits[3] / 1000)).toBeCloseTo(gateAt('word', 3), 0);
    expect(race.ghost(r.ms / 1000)).toBeGreaterThanOrEqual(TOTAL - 1);
  });

  it('are read from old and damaged saves', () => {
    const old: Partial<ReturnType<typeof newSave>> = newSave();
    delete old.race;
    expect(migrate(old)!.race).toEqual({ runs: 0, best: {} });
    const good = { ms: 90000, stars: 2, splits: [1, 2] };
    expect(migrate({ ...newSave(), race: { runs: 'x', best: { word: good, picture: { ms: 'a' }, sentence: null } } })!.race).toEqual({ runs: 0, best: { word: good } });
    expect(migrate({ ...newSave(), race: null })!.race).toEqual({ runs: 0, best: {} });
  });
});
