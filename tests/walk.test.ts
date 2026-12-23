import { describe, expect, it } from 'vitest';
import { goodStart, mixed, withZone } from '../src/ui/walk';
import { WORDS } from '../src/content/words';

describe('sentences built from pieces', () => {
  it('keeps the right beginning and nothing after it', () => {
    const s = 'He is on his boat.';
    expect(goodStart(['he', 'is', 'on', 'boat', 'his'], s)).toBe(3);
    expect(goodStart(['is', 'he', 'on', 'his', 'boat'], s)).toBe(0);
    expect(goodStart(['He', 'is', 'on', 'his', 'boat'], s)).toBe(5);
  });
  it('never lays the pieces out in order', () => {
    for (let i = 0; i < 200; i++) {
      const bank = mixed('Where were you?', WORDS, String(i));
      expect(bank).toHaveLength(3);
      expect(goodStart(bank, 'Where were you?')).toBeLessThan(3);
    }
  });
  it('says which part of the island a name belongs to', () => expect(withZone('Suri', 'fish_stall')).toBe('Suri · Bến cảng'));
});
