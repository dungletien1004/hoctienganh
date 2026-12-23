import { describe, expect, it } from 'vitest';
import { otherOrders, sameSentence } from '../src/learning/orders';
import { plain } from '../src/game/daily';
import { WORDS } from '../src/content/words';
import { QUESTS } from '../src/content/quests';

describe('other right orders of a sentence', () => {
  const has = (ex: string, other: string) => expect(otherOrders(ex), ex).toContain(plain(other));
  it('lets the time stand first or last', () => {
    has('At Halloween we cut a face into a pumpkin.', 'We cut a face into a pumpkin at Halloween.');
    has('I walk in the morning.', 'In the morning I walk');
    has('It is sunny today.', 'Today it is sunny');
    has('We sometimes eat outside.', 'Sometimes we eat outside');
    has('Close the door, please.', 'Please close the door');
    has('Suddenly the light went out.', 'The light went out suddenly');
  });
  it('knows when two halves may change places', () => {
    has('I see a cat and a dog.', 'I see a dog and a cat');
    has('Although it was late, we stayed.', 'We stayed although it was late');
    has('Pip is my friend.', 'My friend is Pip');
  });
  it('never offers the sentence itself, a question, or other words than the sentence has', () => {
    const bag = (s: string) => s.split(' ').sort().join(' ');
    for (const w of WORDS) for (const o of otherOrders(w.ex)) {
      expect(o).not.toBe(plain(w.ex));
      expect(bag(o), w.ex).toBe(bag(plain(w.ex)));
    }
    expect(otherOrders('What is this?')).toEqual([]);
  });
  it('leaves only one right order in the sentences quests ask to be built, apart from those accepted', () => {
    const built = QUESTS.flatMap((q) => q.steps.flatMap((s) => (s.type === 'build' ? [s.answer] : [])));
    expect(built).toContain('The animals are very happy');
    for (const b of built) expect(b).not.toMatch(/\b(now|never|always|today)\b/);
  });
});

describe('the same sentence written another way', () => {
  it('ignores figures, spelling, short forms, capitals and stops', () => {
    for (const [a, b] of [['I have ten fingers.', 'i have 10 fingers'], ['The harbour is quiet at night.', 'the harbor is quiet at night'], ['I am here.', "I'm here"], ['Do not run here.', 'don’t run here'], ['It is a big box.', "it's a big box"], ['The café is open', 'the cafe is open']]) expect(sameSentence(a, b), b).toBe(true);
  });
  it('still hears a wrong word', () => {
    for (const [a, b] of [['My mum is a cook.', 'My mother is a cook'], ['I see a boat.', 'I see boat'], ['I have two boats', 'I have two boat']]) expect(sameSentence(a, b), b).toBe(false);
  });
});
