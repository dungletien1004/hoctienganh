import { describe, expect, it } from 'vitest';
import { makeBulletin } from '../src/game/radio';
import { answer, ATTRS, clue, clueLine, deducible, fits, leftOver, makeCase, solutions, VALUE_VI, VALUES } from '../src/game/mystery';

const days = Array.from({ length: 365 }, (_, i) => `2027-${i}`);

describe('the missing thing', () => {
  it('always has exactly one culprit', () => {
    for (const lv of [0, 1, 2, 3, 6]) {
      for (const others of [['a', 'b', 'c'], ['a', 'b', 'c', 'd', 'e', 'f', 'g']]) {
        for (const day of days) {
          const kase = makeCase(day, lv, others);
          expect(solutions(kase).map((s) => s.id)).toEqual([kase.culprit]);
          expect(kase.clues.map((c) => clueLine(c, lv)).join(' ')).not.toContain('undefined');
        }
      }
    }
  });
});

describe('what is said about the missing thing', () => {
  const others = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  it('has Vietnamese for every clue and every answer', () => {
    for (const list of Object.values(VALUES)) for (const v of list) expect(VALUE_VI[v], v).toBeTruthy();
    for (const lv of [0, 1, 2, 3, 4, 6]) for (const day of days.slice(0, 60)) {
      const k = makeCase(day, lv, others);
      for (const l of [...k.clues.map((c) => clue(c, lv)), ...k.suspects.flatMap((s) => ATTRS.map((a) => answer(s, a, lv)))]) {
        expect(l.vi, l.en).not.toMatch(/undefined|\b(at|in) the\b/);
        expect(l.en).not.toContain('undefined');
      }
    }
  });

  it('is roundabout from B2: the answer never holds the word of the clue', () => {
    for (const day of days.slice(0, 60)) for (const s of makeCase(day, 4, others).suspects) for (const a of ATTRS) {
      expect(answer(s, a, 4).en.toLowerCase()).not.toContain(s[a].split(' ').at(-1)!);
    }
  });

  it('gives a complete beginner three people and every clue at once', () => {
    const k = makeCase(days[0], 0, others);
    expect(k.suspects).toHaveLength(3);
    expect(k.clues.every((c) => c.from === 'n_pip')).toBe(true);
  });

  it('can be solved as soon as the notes leave one name, and not before', () => {
    for (const day of days) {
      const k = makeCase(day, 2, others), known = new Set<string>();
      expect(leftOver(k, known)).toHaveLength(4);
      for (const c of k.clues) {
        known.add(`clue:${c.attr}`);
        for (const s of k.suspects) {
          known.add(`${s.id}:${c.attr}`);
          const left = leftOver(k, known);
          expect(left.some((x) => x.id === k.culprit)).toBe(true);
          expect(left.includes(s)).toBe(k.clues.every((x) => !known.has(`clue:${x.attr}`) || !known.has(`${s.id}:${x.attr}`) || fits(s, x)));
        }
      }
      expect(leftOver(k, known).map((x) => x.id)).toEqual([k.culprit]);
      const clues = k.clues.map((c) => `clue:${c.attr}`), of = (id: string) => ATTRS.map((a) => `${id}:${a}`);
      expect(deducible(k, new Set(clues))).toBe(false);
      expect(deducible(k, new Set(of(k.culprit)))).toBe(false);
      expect(deducible(k, new Set([...clues, ...of(k.culprit)]))).toBe(true);
    }
  });
});

describe('echo radio', () => {
  const reach = {
    places: [{ spot: 'dock' as const, name: 'the dock' }, { spot: 'fish_stall' as const, name: 'the fish stall' }],
    npcs: [{ id: 'n_marlo', name: 'Captain Marlo' }],
    things: [],
  };
  const island = {
    places: [['dock', 'the dock'], ['well', 'the well'], ['cafe', 'the café'], ['library', 'the library building'], ['barn', 'the barn']].map(([spot, name]) => ({ spot: spot as 'dock', name, riddle: `the place called ${spot}` })),
    npcs: ['Pip', 'Suri', 'Nana Bo'].map((name) => ({ id: `n_${name}`, name })),
    things: [['w_box', 'box', 'cái hộp'], ['w_apple', 'apple', 'quả táo'], ['w_car', 'car', 'ô tô']].map(([id, en, vi]) => ({ id, en, vi })),
  };
  it('asks for every task in words, and slips in a different way and place from day to day', () => {
    const kinds = new Set<string>(), shapes = new Set<string>();
    for (const lv of [0, 1, 2, 3, 4, 6]) for (const day of days) {
      const b = makeBulletin(day, lv, island);
      expect(b.said).toHaveLength(b.tasks.length);
      b.tasks.forEach((t, i) => {
        expect(b.lines).toContain(b.said[i]);
        expect(b.said[i].en).toContain(t.kind === 'go' && lv >= 4 ? t.riddle! : t.name);
        // the Vietnamese is Vietnamese all through
        expect(b.said[i].vi).not.toMatch(/\bthe\b/i);
        if (b.said[i].en.split(/[.:,] /).length > 3) { kinds.add(`${t.kind}${i}`); shapes.add(b.said[i].en.replace(/the [^.:,]+?(?=[.:,]| instead| today)/g, 'X').replace(/^\w+( \w+)?, /, '')); }
      });
      if (lv < 2) expect(b.lines.map((l) => l.en).join(' ')).not.toMatch(/sorry|instead|not|before/i);
    }
    expect(kinds.size).toBeGreaterThan(8);
    expect(shapes.size).toBeGreaterThan(6);
  });

  it('gives a doable walk even to someone with nothing woken yet', () => {
    for (const lv of [0, 1, 4]) {
      const b = makeBulletin('d', lv, reach);
      expect(b.tasks.length).toBeGreaterThanOrEqual(2);
      expect(b.said).toHaveLength(b.tasks.length);
      expect(makeBulletin('d', lv, reach)).toEqual(b);
    }
  });
});
