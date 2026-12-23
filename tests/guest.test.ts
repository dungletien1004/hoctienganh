import { describe, expect, it, vi } from 'vitest';
import { AXES, GUESTS, KINDS, OPTIONS } from '../src/content/guest';
import { SPOTS, type SpotId } from '../src/content/types';
import { WORDS } from '../src/content/words';
import { complaint, fits, makeVisit, suggestion, talk } from '../src/game/guest';
import { openZones } from '../src/game/rules';
import { newSave } from '../src/core/save';
import { SPOT_POS, zoneAt } from '../src/world/layout';

vi.setConfig({ testTimeout: 30000 });

const days = Array.from({ length: 365 }, (_, i) => `2027-${i}`);
/** what is reachable as soon as the village opens */
const early = SPOTS.filter((s) => { const z = zoneAt(...SPOT_POS[s]); return !z || z === 'harbor' || z === 'village'; });

describe('the ferry guest', () => {
  it('has 20 guests and only practises real words', () => {
    expect(new Set(GUESTS.map(([n]) => n)).size).toBe(20);
    const ids = new Set(WORDS.map((w) => w.id));
    for (const o of OPTIONS) if (o.wordId) expect(ids, o.name).toContain(o.wordId);
  });

  it('has exactly one right suggestion of each kind, every day of the year', () => {
    for (const spots of [early, [...SPOTS] as SpotId[]]) {
      for (const day of days) {
        const v = makeVisit(day, spots);
        for (const kind of KINDS) {
          expect(v.choices[kind], `${day} ${kind}`).toHaveLength(4);
          expect(v.choices[kind].filter((o) => fits(o, v.wants[kind])), `${day} ${kind}`).toHaveLength(1);
          for (const o of v.choices[kind]) {
            if (o.spot) expect(spots).toContain(o.spot);
            for (const lv of [1, 4]) expect(suggestion(o, lv)).not.toContain('undefined');
          }
        }
        expect(AXES[v.hint.kind][v.hint.axis].hint).toHaveLength(2);
        expect(makeVisit(day, spots)).toEqual(v);
      }
    }
  });

  it('complains about what was actually offered', () => {
    const soup = OPTIONS.find((o) => o.name === 'soup')!, salad = OPTIONS.find((o) => o.name === 'salad')!;
    expect(complaint(soup, [false, false]).en).toContain('that is hot');
    expect(complaint(salad, [true, false]).en).toContain('that is cold');
    for (const o of OPTIONS) if (o.kind === 'food') expect(o.say).not.toBe('You can eat sandwich.');
  });

  it('talks the long way round from B2 without using the plain word, and still in both languages', () => {
    const plain = [[/\bcold\b/, /\bhot\b/], [/hungry\.|to eat/, /thirsty/], [/\bbusy\b/, /\bquiet\b/], [/no more water/, /love the water/], [/sit still/, /\bactive\b/], [/\balone\b/, /\bfriends\b/]];
    KINDS.flatMap((k) => ([0, 1] as const).map((a) => [k, a] as const)).forEach(([kind, axis], i) => {
      const hard = talk(kind, axis, 4), easy = talk(kind, axis, 1);
      expect(hard.ask).not.toBe(easy.ask);
      hard.answer.forEach((l, side) => {
        expect(l.en.toLowerCase(), l.en).not.toMatch(plain[i][side]);
        expect(l.vi.length).toBeGreaterThan(5);
      });
    });
    const soup = OPTIONS.find((o) => o.name === 'soup')!;
    expect(suggestion(soup, 1)).toBe('You can eat soup.');
    expect(suggestion(soup, 3)).toBe('You can eat soup because it is hot.');
    expect(suggestion(soup, 4)).toBe('You might want to eat soup, since it is hot.');
  });

  it('is played with at least the harbour and the village open', () => {
    const save = newSave();
    save.awakened = Array.from({ length: 5 }, (_, i) => `x${i}`);
    expect(openZones(save).has('village')).toBe(true);
  });
});
