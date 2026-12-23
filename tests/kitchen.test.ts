import { describe, expect, it } from 'vitest';
import { INGREDIENTS, RECIPES } from '../src/content/kitchen';
import { WORDS } from '../src/content/words';
import { dishName, makeDish } from '../src/game/kitchen';

const days = Array.from({ length: 366 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
const inZones = (...zones: string[]) => new Set(WORDS.filter((w) => w.zone && zones.includes(w.zone)).map((w) => w.id));
const village = inZones('harbor', 'village');
const farm = inZones('harbor', 'village', 'farm');

describe('kitchen', () => {
  it('asks only for things that stand somewhere on the island', () => {
    const placed = new Set(WORDS.filter((w) => w.zone && w.icon).map((w) => w.id));
    for (const id of Object.keys(INGREDIENTS)) expect(placed.has(id), id).toBe(true);
    for (const r of RECIPES) for (const id of [...r.uses, ...r.swaps.flat()]) expect(INGREDIENTS[id], `${r.id} ${id}`).toBeTruthy();
  });

  it('has a full dish every day once the village is open, from what is within reach', () => {
    for (const day of days) for (let level = 0; level <= 6; level++) {
      const have = level < 2 ? village : farm;
      const dish = makeDish(day, level, have)!;
      expect(dish.needs).toHaveLength(level === 0 ? 2 : level <= 2 ? 3 : 4);
      const words = dish.needs.map((n) => n.word);
      expect(new Set(words).size).toBe(words.length);
      for (const n of dish.needs) {
        expect(have.has(n.word)).toBe(true);
        expect(dish.lines).toContain(n.line);
      }
      if (level === 0) expect(dish.needs.every((n) => n.qty === 1)).toBe(true);
    }
  });

  it('turns the last two around from B1, and sometimes runs out of something', () => {
    const b1 = days.map((d) => makeDish(d, 3, farm)!);
    for (const dish of b1) {
      const before = dish.lines.find((l) => l.en.startsWith('Before you get'));
      expect(before).toBeTruthy();
    }
    expect(b1.some((d) => d.lines.some((l) => l.en.startsWith('Oh, wait.')))).toBe(true);
  });

  it('puts an article before a dish that comes one at a time', () => {
    const name = (id: string) => dishName(RECIPES.find((r) => r.id === id)!);
    expect([name('fish_sandwich'), name('apple_pie'), name('fish_soup')]).toEqual(['a fish sandwich', 'an apple pie', 'fish soup']);
  });

  it('changes her mind in more than one way, and never asks for what she has just ruled out', () => {
    const seen = new Set<string>();
    for (const day of days) for (const level of [2, 3, 4, 6]) {
      const dish = makeDish(day, level, farm)!, text = dish.lines.map((l) => l.en).join(' ');
      expect(text).not.toMatch(/undefined|no bags|two a /);
      for (const [key, re] of Object.entries({ out: /We have no/, wrong: /I was wrong/, eaten: /Pip has eaten/, less: /too many/, more: /not enough/, spare: /Don’t get any|We won’t/ })) if (re.test(text)) seen.add(key);
      const spared = text.match(/Don’t get any (\w+)|Most people add (\w+)/);
      if (spared) for (const n of dish.needs) expect(INGREDIENTS[n.word].two, day).not.toContain(spared[1] ?? spared[2]);
      for (const n of dish.needs) if (/too many/.test(n.line.en)) expect(n.qty).toBe(1);
    }
    expect(seen.size).toBe(6);
    for (const day of days) for (const level of [0, 1]) expect(makeDish(day, level, village)!.lines.map((l) => l.en).join(' ')).not.toMatch(/Hmm|wait|wrong|Don’t|won’t|eaten/);
  });

  it('still has something to cook for a strong player who has only the village', () => {
    for (const day of days) expect(makeDish(day, 4, village)!.needs.length).toBeGreaterThanOrEqual(3);
    expect(new Set(days.map((d) => makeDish(d, 4, village)!.recipe.id)).size).toBeGreaterThan(3);
  });

  it('gives the same dish all day', () => {
    expect(makeDish(days[0], 2, village)).toEqual(makeDish(days[0], 2, village));
  });
});
