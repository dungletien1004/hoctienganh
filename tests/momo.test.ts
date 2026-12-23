import { describe, expect, it } from 'vitest';
import { PLACES, makeTask, model, parse, perform, solved, type Yard } from '../src/game/momo';

const yard = (): Yard => ({ momo: null, things: [
  { id: 'red book', icon: '', noun: 'book', adj: 'red', vi: '' }, { id: 'blue book', icon: '', noun: 'book', adj: 'blue', vi: '' }, { id: 'fish', icon: '', noun: 'fish', vi: '' }],
at: { 'red book': 'ground', 'blue book': 'ground', fish: 'ground' } });
const run = (text: string) => {
  const p = parse(text);
  return 'stuck' in p ? { stuck: p.stuck } : perform(yard(), p.orders);
};
const at = (text: string, id: string) => { const r = run(text); return 'ok' in r && r.ok ? r.yard.at[id] : r; };

describe('Momo does what you say', () => {
  it('understands many ways of saying the same thing', () => {
    for (const s of ['Put the fish in the well.', 'put the fish into the well', 'Momo, please put the fish inside the well!', 'Pick up the fish and put it in the well.',
      'Take the fish, go to the well and drop it in the well.', 'Could you put the fish in the well, please?', 'Pick the fish up. Then put it in the well.']) {
      expect(at(s, 'fish'), s).toEqual({ prep: 'in', place: 'well' });
    }
    expect(at('Put the fish next to the tree', 'fish')).toEqual({ prep: 'next to', place: 'tree' });
    expect(at('Bring the fish to the house', 'fish')).toEqual({ prep: 'next to', place: 'house' });
    expect(at('Put both books under the bench', 'blue book')).toEqual({ prep: 'under', place: 'bench' });
    expect(at('Put the red book and the fish on the bench', 'fish')).toEqual({ prep: 'on', place: 'bench' });
  });

  it('is literal: the wrong word goes to the wrong place', () => {
    expect(at('Put the fish behind the well', 'fish')).toEqual({ prep: 'behind', place: 'well' });
  });

  it('asks instead of guessing, and changes nothing', () => {
    expect(run('Put the book on the bench')).toEqual({ ok: false, ask: 'Which book? The red one or the blue one?' });
    expect(run('Put it on the bench')).toMatchObject({ ok: false });
    expect(run('Put the fish on the well')).toMatchObject({ ok: false });
    expect(run('Throw the fish')).toEqual({ stuck: 'throw' });
    expect(run('Put the fish')).toMatchObject({ ok: true });
    expect(parse('put fish in well')).toMatchObject({ missingArticle: true });
  });

  it('has a yard every day that one good sentence can solve', () => {
    for (let band = 0; band < 3; band++) for (let d = 0; d < 366; d++) {
      const t = makeTask(`momo:${d}:0`, band);
      expect(solved(t, t.yard)).toBe(false);
      const p = parse(model(t));
      expect('orders' in p, model(t)).toBe(true);
      const r = perform(t.yard, 'orders' in p ? p.orders : []);
      expect(r.ok && solved(t, r.yard), model(t)).toBe(true);
      for (const g of Object.values(t.goal)) expect(PLACES.find((x) => x.id === g.place)!.preps).toContain(g.prep);
    }
  });
});
