import { describe, expect, it } from 'vitest';
import { CHATTER } from '../src/content/chatter';
import { GROUP_PUZZLES } from '../src/content/daily';
import { GAPS_AFTER, LETTER_AFTER } from '../src/content/letter';
import { DRILLS } from '../src/content/drills';
import { PAGES } from '../src/content/pages';
import { SIGNS } from '../src/content/signs';
import { NPCS } from '../src/content/npcs';
import { QUESTS } from '../src/content/quests';
import { LEVELS, SPOTS, ZONES, type Level, type Step, type ZoneId } from '../src/content/types';
import { WORDS } from '../src/content/words';

const words = new Map(WORDS.map((w) => [w.id, w]));
const drills = new Map(DRILLS.map((d) => [d.id, d]));
const npcIds = new Set(NPCS.map((n) => n.id));
const quests = new Map(QUESTS.map((q) => [q.id, q]));
const rank = (l: Level) => LEVELS.indexOf(l);
const duplicates = (values: string[]) => values.filter((v, i) => values.indexOf(v) !== i);
const steps: { quest: string; step: Step }[] = QUESTS.flatMap((q) => q.steps.map((step) => ({ quest: q.id, step })));
const countWords = (s: string) => s.trim().split(/\s+/).length;

describe('ids', () => {
  it('are unique', () => {
    for (const list of [WORDS, DRILLS, NPCS, QUESTS]) {
      expect(duplicates(list.map((x) => x.id))).toEqual([]);
    }
    expect(duplicates(WORDS.map((w) => w.en.toLowerCase()))).toEqual([]);
    expect(duplicates(DRILLS.map((d) => d.prompt))).toEqual([]);
  });
});

describe('words', () => {
  it('meet the per-level minimums', () => {
    const min: Record<Level, number> = { PreA1: 70, A1: 90, A2: 70, B1: 50, B2: 35, C1: 25, C2: 15 };
    for (const level of LEVELS) {
      expect(WORDS.filter((w) => w.level === level).length, level).toBeGreaterThanOrEqual(min[level]);
    }
  });

  it('use `en` as a whole word in the example', () => {
    const bad = WORDS.filter((w) => {
      const escaped = w.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      return !new RegExp(`(^|[^A-Za-z])${escaped}`, 'i').test(w.ex);
    });
    expect(bad.map((w) => w.id)).toEqual([]);
  });

  it('give every placeable object an icon and a real zone', () => {
    const placed = WORDS.filter((w) => w.zone);
    expect(placed.length).toBeGreaterThanOrEqual(60);
    for (const w of placed) {
      expect(w.icon, w.id).not.toBe('');
      expect(ZONES, w.id).toContain(w.zone);
    }
    for (const zone of ZONES) expect(placed.some((w) => w.zone === zone), zone).toBe(true);
  });
});

describe('drills', () => {
  it('cover every level with a single listed answer', () => {
    expect(DRILLS.length).toBeGreaterThanOrEqual(140);
    for (const level of LEVELS) expect(DRILLS.some((d) => d.level === level), level).toBe(true);
    for (const d of DRILLS) {
      expect(d.prompt, d.id).toContain('___');
      expect(d.wrong.length, d.id).toBeGreaterThanOrEqual(2);
      expect(d.wrong.length, d.id).toBeLessThanOrEqual(3);
      expect(duplicates([d.answer, ...d.wrong].map((s) => s.toLowerCase())), d.id).toEqual([]);
      expect(d.explainVi && d.explainEn, d.id).toBeTruthy();
    }
  });
});

describe('npcs', () => {
  it('stand on distinct, existing spots', () => {
    expect(NPCS.length).toBeGreaterThanOrEqual(8);
    expect(NPCS.length).toBeLessThanOrEqual(10);
    for (const n of NPCS) expect(SPOTS, n.id).toContain(n.spot);
    expect(duplicates(NPCS.map((n) => n.spot))).toEqual([]);
  });
});

describe('quests', () => {
  it('have enough main and side quests and use every step type', () => {
    expect(QUESTS.filter((q) => q.main).length).toBeGreaterThanOrEqual(12);
    expect(QUESTS.filter((q) => !q.main).length).toBeGreaterThanOrEqual(8);
    const used = new Set(steps.map((s) => s.step.type));
    expect([...used].sort()).toEqual(['build', 'dialogue', 'find', 'mystery', 'practice', 'sequence', 'serve', 'write']);
  });

  it('start with a short PreA1 quest', () => {
    const first = quests.get('q_arrival')!;
    expect(first.level).toBe('PreA1');
    expect(first.requires).toEqual([]);
    expect(first.steps.length).toBeLessThanOrEqual(3);
  });

  it('reference existing npcs, quests, words, drills and spots', () => {
    for (const q of QUESTS) {
      expect(npcIds.has(q.npc), `${q.id} npc ${q.npc}`).toBe(true);
      for (const r of q.requires) expect(quests.has(r), `${q.id} requires ${r}`).toBe(true);
      if (q.reward.item) expect(words.has(q.reward.item), `${q.id} item ${q.reward.item}`).toBe(true);
    }
    for (const { quest, step } of steps) {
      if (step.type === 'find') expect(SPOTS, quest).toContain(step.spot);
      if (step.type === 'practice') {
        expect((step.words?.length ?? 0) + (step.drills?.length ?? 0), quest).toBeGreaterThan(0);
        for (const id of step.words ?? []) expect(words.has(id), `${quest} word ${id}`).toBe(true);
        for (const id of step.drills ?? []) expect(drills.has(id), `${quest} drill ${id}`).toBe(true);
      }
    }
  });

  it('let a beginner walk between every two bites of practice', () => {
    for (const q of QUESTS) {
      if (rank(q.level) > rank('A2')) continue;
      let sinceWalk = 0;
      for (const step of q.steps) {
        if (step.type === 'find') sinceWalk = 0;
        if (step.type !== 'practice') continue;
        sinceWalk += (step.words?.length ?? 0) + (step.drills?.length ?? 0);
        expect(sinceWalk, q.id).toBeLessThanOrEqual(2);
      }
    }
  });

  it('give carried objects a real, visible word that the instruction names', () => {
    let carried = 0;
    for (const { quest, step } of steps) {
      if (step.type !== 'find' || !step.carry) continue;
      carried++;
      const word = words.get(step.carry);
      expect(word?.icon, `${quest} carry ${step.carry}`).toBeTruthy();
      expect(step.instruction.en.toLowerCase(), quest).toContain(word!.en.toLowerCase());
      expect(step.done?.en && step.done.vi, `${quest} done`).toBeTruthy();
    }
    expect(carried).toBeGreaterThan(0);
  });

  it('only serve menu items that exist and have an icon', () => {
    for (const { quest, step } of steps) {
      if (step.type !== 'serve') continue;
      for (const id of step.menu) expect(words.get(id)?.icon, `${quest} menu ${id}`).toBeTruthy();
      for (const o of step.orders) {
        for (const item of o.items) {
          expect(step.menu, `${quest} order ${item.word}`).toContain(item.word);
          expect(item.qty, quest).toBeGreaterThan(0);
        }
      }
    }
  });

  it('have valid answers', () => {
    for (const { quest, step } of steps) {
      if (step.type === 'dialogue') {
        expect(step.choices === undefined, quest).toBe(step.answer === undefined);
        if (step.choices) expect(step.choices[step.answer!], quest).toBeDefined();
      }
      if (step.type === 'mystery') expect(step.options[step.answer], quest).toBeDefined();
      if (step.type === 'sequence') expect(step.steps.length, quest).toBeGreaterThanOrEqual(3);
      if (step.type === 'build') expect(countWords(step.answer), quest).toBeGreaterThanOrEqual(3);
      if (step.type === 'write') {
        expect(countWords(step.sample), quest).toBeGreaterThanOrEqual(step.minWords);
        for (const phrase of step.mustInclude) {
          expect(step.sample.toLowerCase(), `${quest} sample misses "${phrase}"`).toContain(phrase.toLowerCase());
        }
      }
    }
  });

  it('have no requires cycles and never require a higher level', () => {
    const done = new Set<string>();
    const visit = (id: string, path: string[]) => {
      expect(path, `cycle: ${[...path, id].join(' -> ')}`).not.toContain(id);
      if (done.has(id)) return;
      for (const r of quests.get(id)!.requires) {
        expect(rank(quests.get(r)!.level), `${id} requires ${r}`).toBeLessThanOrEqual(rank(quests.get(id)!.level));
        visit(r, [...path, id]);
      }
      done.add(id);
    };
    for (const q of QUESTS) visit(q.id, []);
  });

  it('keep the main story reachable from q_arrival', () => {
    const reaches = (id: string): boolean => id === 'q_arrival' || quests.get(id)!.requires.some(reaches);
    expect(QUESTS.filter((q) => !reaches(q.id)).map((q) => q.id)).toEqual([]);
  });
});

describe('chatter', () => {
  it('gives every npc exactly one set of 6 day, 3 night and 3 rain lines', () => {
    expect(CHATTER.map((c) => c.npc).sort()).toEqual(NPCS.map((n) => n.id).sort());
    for (const c of CHATTER) {
      expect([c.day.length, c.night.length, c.rain.length], c.npc).toEqual([6, 3, 3]);
      const all = [...c.day, ...c.night, ...c.rain];
      for (const line of all) expect(line.en.trim() && line.vi.trim(), c.npc).toBeTruthy();
      expect(duplicates(all.map((l) => l.en)), c.npc).toEqual([]);
    }
  });
});

describe('pages', () => {
  const count: Record<Level, number> = { PreA1: 4, A1: 5, A2: 5, B1: 4, B2: 3, C1: 4, C2: 3 };
  const zonesFor: Record<Level, ZoneId[]> = {
    PreA1: ['harbor'], A1: ['village', 'farm'], A2: ['farm', 'forest'], B1: ['forest', 'town'],
    B2: ['town'], C1: ['lighthouse'], C2: ['lighthouse'],
  };

  it('have unique ids and the planned number per level', () => {
    expect(PAGES.length).toBe(28);
    expect(duplicates(PAGES.map((p) => p.id))).toEqual([]);
    for (const level of LEVELS) expect(PAGES.filter((p) => p.level === level).length, level).toBe(count[level]);
  });

  it('are well formed and placed in a zone that fits the level', () => {
    for (const p of PAGES) {
      expect(zonesFor[p.level], p.id).toContain(p.zone);
      expect(p.lines.length, p.id).toBeGreaterThanOrEqual(3);
      expect(p.lines.length, p.id).toBeLessThanOrEqual(8);
      expect(p.options.length, p.id).toBe(3);
      expect(p.options[p.answer], p.id).toBeDefined();
      expect(duplicates(p.options.map((o) => o.en)), p.id).toEqual([]);
      for (const line of [p.title, p.question, ...p.lines, ...p.options]) expect(line.en && line.vi, p.id).toBeTruthy();
      expect(p.explainVi, p.id).toBeTruthy();
    }
  });
});

describe('advanced grammar depth', () => {
  const advanced = DRILLS.filter((d) => rank(d.level) >= rank('B1'));

  it('has enough questions per level to level up without repeats', () => {
    for (const level of ['B1', 'B2', 'C1', 'C2'] as Level[]) {
      expect(DRILLS.filter((d) => d.level === level).length, level).toBeGreaterThanOrEqual(30);
    }
  });

  it('gives every B1+ grammar point at least 3 questions, so a pattern card has other examples', () => {
    const thin = advanced.filter((d) => DRILLS.filter((x) => x.point === d.point).length < 3);
    expect([...new Set(thin.map((d) => d.point))]).toEqual([]);
  });
});

describe('signs', () => {
  it('cover PreA1 to B2 with unique ids and sentences', () => {
    expect(SIGNS.length).toBeGreaterThanOrEqual(40);
    expect(duplicates(SIGNS.map((s) => s.id))).toEqual([]);
    expect(duplicates(SIGNS.map((s) => s.wrong))).toEqual([]);
    for (const level of LEVELS.slice(0, rank('B2') + 1)) expect(SIGNS.some((s) => s.level === level), level).toBe(true);
    expect(SIGNS.filter((s) => rank(s.level) > rank('B2'))).toEqual([]);
  });

  it('offer three different fixes of similar length, none equal to the broken sign', () => {
    for (const s of SIGNS) {
      expect(s.options.length, s.id).toBe(3);
      expect(duplicates(s.options), s.id).toEqual([]);
      expect(s.options[s.answer], s.id).toBeDefined();
      expect(s.options, s.id).not.toContain(s.wrong);
      const lengths = s.options.map((o) => o.length);
      expect(Math.max(...lengths) - Math.min(...lengths), s.id).toBeLessThanOrEqual(8);
      expect(s.vi && s.explainVi, s.id).toBeTruthy();
    }
  });

  it('use grammar points that the drills teach, and vary the answer position', () => {
    const points = new Set(DRILLS.map((d) => d.point));
    for (const s of SIGNS) expect(points.has(s.point), `${s.id} ${s.point}`).toBe(true);
    for (const i of [0, 1, 2]) expect(SIGNS.filter((s) => s.answer === i).length).toBeGreaterThanOrEqual(10);
  });
});

describe('writing frames', () => {
  const writes = QUESTS.flatMap((q) => q.steps.flatMap((s) => (s.type === 'write' ? [{ q, s }] : [])));
  /** every sentence a player can build from the correct choices, joined the way the UI joins it */
  const correct = (frame: (string | string[])[]) => frame.reduce<string[]>((all, part) => {
    const next = Array.isArray(part) ? part.filter((o) => !o.startsWith('*')) : [part];
    return all.flatMap((head) => next.map((p) => `${head} ${p}`));
  }, ['']).map((t) => t.replace(/\s+/g, ' ').replace(/ \./g, '.').trim());

  it('exist for every write step from B1 up, with at least three graded gaps', () => {
    for (const { q, s } of writes) {
      if (rank(q.level) < rank('B1')) continue;
      const graded = (s.frame ?? []).filter((p) => Array.isArray(p) && p.some((o) => o.startsWith('*')));
      expect(graded.length, q.id).toBeGreaterThanOrEqual(3);
    }
  });

  it('meet the requirements and punctuate cleanly in every correct combination', () => {
    for (const { q, s } of writes) {
      if (!s.frame) continue;
      for (const text of correct(s.frame)) {
        expect(text, q.id).not.toMatch(/ [,;:?!.]/);
        expect(countWords(text), q.id).toBeGreaterThanOrEqual(s.minWords);
        for (const phrase of s.mustInclude) expect(text.toLowerCase(), `${q.id} "${phrase}"`).toContain(phrase.toLowerCase());
      }
    }
  });
});

describe('letter after the ending', () => {
  it('has 14 sentences, each hiding one word that appears exactly once', () => {
    expect(LETTER_AFTER).toHaveLength(14);
    expect(GAPS_AFTER).toHaveLength(LETTER_AFTER.length);
    GAPS_AFTER.forEach(([word, ...wrong], i) => {
      const { en, vi } = LETTER_AFTER[i];
      expect(vi, en).toBeTruthy();
      expect(en.match(new RegExp(`\\b${word}\\b`, 'g')), `"${word}" in: ${en}`).toHaveLength(1);
      expect(duplicates([word, ...wrong]), en).toEqual([]);
    });
  });
});

describe('daily group puzzles', () => {
  it('has unique ids and about 30 puzzles covering every level', () => {
    expect(duplicates(GROUP_PUZZLES.map((p) => p.id))).toEqual([]);
    expect(GROUP_PUZZLES.length).toBeGreaterThanOrEqual(30);
    for (const level of LEVELS) expect(GROUP_PUZZLES.some((p) => p.level === level), level).toBe(true);
  });

  it('has 4 named groups of 4 different single lowercase words in each puzzle', () => {
    for (const p of GROUP_PUZZLES) {
      expect(LEVELS, p.id).toContain(p.level);
      expect(p.groups, p.id).toHaveLength(4);
      expect(duplicates(p.groups.map((g) => g.en)), p.id).toEqual([]);
      for (const g of p.groups) {
        expect(g.en, p.id).toBeTruthy();
        expect(g.vi, p.id).toBeTruthy();
        expect(g.words, `${p.id} ${g.en}`).toHaveLength(4);
        for (const word of g.words) expect(word, p.id).toMatch(/^[a-z]+$/);
      }
      expect(duplicates(p.groups.flatMap((g) => g.words)), p.id).toEqual([]);
    }
  });
});
