import { describe, expect, it } from 'vitest';
import { migrate, newSave } from '../src/core/save';

describe('loading a damaged save', () => {
  it('keeps the default for a field of the wrong kind and the rest as written', () => {
    const out = migrate({ v: newSave().v, name: 'An', awakened: null, coins: 'many', cards: [] })!;
    expect(out.name).toBe('An');
    expect(out.awakened).toEqual([]);
    expect(out.coins).toBe(newSave().coins);
    expect(out.cards).toEqual({});
  });
});
