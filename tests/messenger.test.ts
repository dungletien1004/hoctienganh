import { describe, expect, it } from 'vitest';
import { MESSAGES } from '../src/content/messages';
import { NPCS } from '../src/content/npcs';
import { accepts, CARRIED, markReport, sameReport, todaysMessages } from '../src/game/messenger';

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
      expect(accepts(m, m.said), m.said).toBe(false);
      for (const x of m.also) expect(accepts(m, x), x).toBe(true);
    }
  });

  it('accepts the usual variants and no others', () => {
    expect(sameReport('He said that he could not come because the ferry was late', 'He said he couldn’t come because the ferry was late.')).toBe(true);
    expect(sameReport('he wondered if you were still angry with him', 'He wondered whether you were still angry with him.')).toBe(true);
    expect(sameReport('He said he can’t come because the ferry is late', 'He said he couldn’t come because the ferry was late.')).toBe(false);
  });

  it('takes the other right ways of passing on a message, and "here" while it is still here', () => {
    const by = (said: string) => MESSAGES.find((m) => m.said.startsWith(said))!;
    const right: [string, string[]][] = [
      ['Why don’t we repair', ['He suggested that we should repair the roof together', 'Marlo suggested repairing the roof together.', 'He suggested we repair the roof together']],
      ['Have you eaten', ['She asked if you had eaten anything that day.', 'She asked if you had eaten anything today', 'Nana asked whether you had eaten anything today']],
      ['How long have you worked', ['He asked how long you had worked here.', 'Pip asked how long you had worked there']],
      ['I will teach you', ['She said that she would teach you to count faster tomorrow', 'She told you that she would teach you to count faster the next day']],
    ];
    for (const [said, list] of right) for (const x of list) expect(accepts(by(said), x), x).toBe(true);
    for (const [said, x] of [['How long have you worked', 'He asked how long had you worked here'], ['Why don’t we repair', 'He suggested to repair the roof together'], ['Have you eaten', 'She asked did you eat anything today']]) expect(accepts(by(said), x), x).toBe(false);
  });

  it('marks only the words that do not belong', () => {
    const m = MESSAGES.find((x) => x.said.startsWith('How long have you'))!;
    expect(markReport(m, 'He asked how long have you worked there').filter((w) => !w.ok).map((w) => w.text)).toEqual(['have']);
    expect(markReport(m, m.told).every((w) => w.ok)).toBe(true);
  });

  it('keeps the walk short for beginners and brings three new messages the next day', () => {
    const all = new Set(NPCS.map((n) => n.id));
    for (let d = 1; d < 28; d++) {
      const day = (n: number) => `2027-03-${String(n).padStart(2, '0')}`;
      const near = new Set(['n_marlo', 'n_pip', 'n_suri']);
      for (const m of todaysMessages(day(d), 1, all)) expect(near.has(m.from) && near.has(m.to), m.said).toBe(true);
      for (const lv of [1, 2, 3, 4]) {
        const today = todaysMessages(day(d), lv, all).map((m) => m.id);
        for (const other of [day(d + 1), `${day(d)}#1`]) expect(todaysMessages(other, lv, all).filter((m) => today.includes(m.id)), `${day(d)} ${other} ${lv}`).toEqual([]);
      }
    }
  });
});
