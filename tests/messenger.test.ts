import { describe, expect, it } from 'vitest';
import { MESSAGES } from '../src/content/messages';
import { NPCS } from '../src/content/npcs';
import { CARRIED, sameReport, todaysMessages } from '../src/game/messenger';

const early = new Set(['n_marlo', 'n_pip', 'n_suri', 'n_nana']);

describe('the messenger', () => {
  it('has three different messages a day at every level once the village is open', () => {
    for (let lv = 0; lv < 7; lv++) for (let d = 1; d <= 28; d++) {
      const list = todaysMessages(`2027-02-${String(d).padStart(2, '0')}`, lv, early);
      expect(new Set(list.map((m) => m.id)).size).toBe(CARRIED);
    }
    expect(todaysMessages('2027-02-01', 3, new Set(['n_marlo']))).toEqual([]);
  });

  it('sends every message between two different real people', () => {
    const ids = NPCS.map((n) => n.id);
    for (const m of MESSAGES) {
      expect(ids).toContain(m.from);
      expect(ids).toContain(m.to);
      expect(m.from).not.toBe(m.to);
      expect(sameReport(m.told, m.told)).toBe(true);
      expect(sameReport(m.said, m.told)).toBe(false);
    }
  });

  it('accepts the usual variants and no others', () => {
    expect(sameReport('He said that he could not come because the ferry was late', 'He said he couldn’t come because the ferry was late.')).toBe(true);
    expect(sameReport('he wondered if you were still angry with him', 'He wondered whether you were still angry with him.')).toBe(true);
    expect(sameReport('He said he can’t come because the ferry is late', 'He said he couldn’t come because the ferry was late.')).toBe(false);
  });
});
