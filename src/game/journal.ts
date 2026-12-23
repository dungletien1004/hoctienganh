/** One question a day: pick it, check the shape of the answer, find the word it practised. */
import { QUESTIONS, type Question } from '../content/journal';
import { LEVELS, type Word } from '../content/types';
import { plain, seeded, shuffled, tokens } from './daily';

export interface Entry { day: string; q: string; a: string }
export const DIARY_MAX = 400;

/** Questions of the player's level (`lv` indexes LEVELS), the unanswered ones first. */
export function todaysQuestion(day: string, lv: number, diary: readonly Entry[]): Question {
  const at = QUESTIONS.filter((q) => q.level === LEVELS[lv]);
  const done = new Set(diary.map((e) => e.q));
  // when a level runs out, unanswered questions from the one below are better than old ones again
  const fresh = [at, QUESTIONS.filter((q) => q.level === LEVELS[lv - 1])].map((l) => l.filter((q) => !done.has(q.id))).find((l) => l.length) ?? [];
  return shuffled(fresh.length ? fresh : at, seeded(`journal:${day}`))[0];
}

/** Short and long forms count the same. */
export const expand = (s: string) => plain(s)
  .replace(/\bi'm\b/g, 'i am').replace(/\bit's\b/g, 'it is').replace(/\bi'd\b/g, 'i would').replace(/\bi'll\b/g, 'i will')
  .replace(/\bi've\b/g, 'i have').replace(/\bthere's\b/g, 'there is').replace(/\bcan't\b|\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not')
  .replace(/n't\b/g, ' not');

const MIN_WORDS = [3, 3, 4, 7, 9, 11, 12];

export type Verdict = 'ok' | 'start' | 'short' | 'link';

/** Only the frame is checked, never whether it is true or well meant. */
export function checkAnswer(q: Question, answer: string): Verdict {
  const text = expand(answer).replace(/^(yes|no) (?=i )/, '');
  const whole = expand(answer);
  const opening = q.open.map(expand).find((o) => [text, whole].some((t) => t === o || t.startsWith(`${o} `)));
  if (opening === undefined) return 'start';
  const count = whole.split(' ').length;
  if (count <= opening.split(' ').length || count < MIN_WORDS[LEVELS.indexOf(q.level)]) return 'short';
  if (q.must && !q.must.some((m) => ` ${whole} `.includes(` ${m} `))) return 'link';
  return 'ok';
}

/** The pieces to build from: every word of the sample, plus a few other choices. */
export function pieces(q: Question, day: string): string[] {
  const own = tokens(q.sample.replace(/[.?!]$/, ''));
  const have = new Set(own.map((w) => w.toLowerCase()));
  const more = [...new Set(q.extra.flatMap(tokens))].filter((w) => !have.has(w.toLowerCase())).slice(0, 8);
  return shuffled([...own, ...more], seeded(`${day}:${q.id}`));
}

const PLAIN_TOPICS = new Set(['pronouns', 'greetings', 'numbers']);

/** The hardest island word the player brought in themselves, if any. */
export function wordUsed(q: Question, answer: string, words: readonly Word[]): Word | undefined {
  const text = ` ${expand(answer)} `;
  const opening = ` ${q.open.map(expand).find((o) => text.startsWith(` ${o} `)) ?? ''} `;
  return words
    .filter((w) => !PLAIN_TOPICS.has(w.topic) && text.includes(` ${plain(w.en)} `) && !opening.includes(` ${plain(w.en)} `))
    .sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level) || b.en.length - a.en.length)[0];
}
