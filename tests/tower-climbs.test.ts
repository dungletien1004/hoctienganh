import { expect, it } from 'vitest';
import { DRILLS } from '../src/content/drills';
import { WORDS } from '../src/content/words';
import { newSave } from '../src/core/save';
import { seeded } from '../src/game/daily';
import { applyAttempt } from '../src/game/rules';
import { atLanding, doors, newClimb, pass, takeCharm } from '../src/game/tower';

const shelf = { words: WORDS, drills: DRILLS, voice: true };

/** median floor and number of questions over many climbs by someone who is right `acc` of the time */
function climbs(acc: number, gently: boolean, again: number) {
  const rand = seeded(`climbs:${acc}`), floors: number[] = [], asked: number[] = [];
  const s = newSave();
  for (const w of WORDS.filter((x) => x.level === 'PreA1').slice(0, 25)) applyAttempt(s, { id: w.id, level: w.level, skill: 'reading', ok: true });
  for (let i = 0; i < 400; i++) {
    const climb = newClimb(gently ? 'PreA1' : undefined);
    let n = 0;
    while (climb.hearts > 0 && n < 200) {
      const back = climb.again?.id, [door] = doors(s, climb, shelf, 'PreA1', rand);
      // a thing explained a moment ago is easier the second time
      const chance = door.id === back ? again : door.level === 'PreA1' ? acc : acc - 0.25;
      n++;
      if (pass(climb, door, rand() < chance, gently ? 'PreA1' : undefined) === 'over') break;
      if (atLanding(climb)) takeCharm(climb, 'heart');
    }
    floors.push(climb.height);
    asked.push(n);
  }
  const mid = (l: number[]) => l.sort((a, b) => a - b)[200];
  return { floor: mid(floors), asked: mid(asked) };
}

it('gives a beginner who is right about half the time a climb worth making', () => {
  const before = climbs(0.45, false, 0.45), after = climbs(0.45, true, 0.6);
  // even if the explanation helped nobody, more hearts alone must make a difference
  const cautious = climbs(0.45, true, 0.45);
  expect(after.floor).toBeGreaterThan(before.floor);
  expect(cautious.asked).toBeGreaterThan(before.asked);
  expect(after.floor).toBeGreaterThanOrEqual(4);
});
