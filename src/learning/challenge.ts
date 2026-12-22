/** Turns a word or drill into one playable question, harder as memory gets stronger. */
import type { Drill, Level, Skill, Word } from '../content/types';
import { shuffle } from '../core/util';
import { levelIndex } from './proficiency';

export type ChallengeKind =
  | 'listen'    // hear the word, pick the picture/meaning
  | 'meaning'   // read English, pick Vietnamese
  | 'recall'    // read Vietnamese / see picture, pick English
  | 'spell'     // assemble letters
  | 'type'      // type the word
  | 'cloze'     // type the word missing from an example sentence
  | 'speak'     // say it (only when the mic is enabled)
  | 'gap';      // grammar drill

export interface Challenge {
  id: string;
  kind: ChallengeKind;
  skill: Skill;
  level: Level;
  prompt: string;
  say?: string;
  answer: string;
  options?: { value: string; label: string; icon?: string }[];
  tiles?: string[];
  word?: Word;
  drill?: Drill;
}

const SYNONYMS = [['mum', 'mother'], ['dad', 'father'], ['tree', 'plant'], ['sorry', 'apologise'], ['argument', 'quarrel'], ['say', 'speak'], ['nervous', 'worry'], ['cup', 'coffee'],
  ['boat', 'ship', 'ferry'], ['house', 'home'], ['road', 'street', 'path'], ['rock', 'stone'], ['happy', 'glad'], ['big', 'large', 'huge'], ['small', 'little', 'tiny'], ['shop', 'store'], ['begin', 'start'], ['talk', 'say', 'speak', 'tell']];

export function distractors(word: Word, pool: readonly Word[], n: number, rnd = Math.random): Word[] {
  const alike = SYNONYMS.filter((g) => g.includes(word.en)).flat();
  const others = pool.filter((w) => w.id !== word.id && w.vi !== word.vi && w.en !== word.en && !alike.includes(w.en));
  const same = shuffle(others.filter((w) => w.topic === word.topic), rnd);
  const rest = shuffle(others.filter((w) => w.topic !== word.topic && Math.abs(levelIndex(w.level) - levelIndex(word.level)) <= 1), rnd);
  return [...same, ...rest, ...shuffle(others, rnd)].filter((w, i, a) => a.indexOf(w) === i).slice(0, n);
}

export function kindsFor(stage: number, word: Word, mic: boolean): ChallengeKind[] {
  const short = word.en.length <= 10 && /^[a-zA-Z]+$/.test(word.en);
  const advanced = levelIndex(word.level) >= levelIndex('B1');
  if (stage <= 1) return ['listen', 'meaning'];
  if (stage === 2) return ['listen', 'recall', short ? 'spell' : 'meaning', ...(mic ? (['speak'] as const) : [])];
  return ['recall', 'type', advanced ? 'cloze' : short ? 'spell' : 'listen', ...(mic ? (['speak'] as const) : [])];
}

const SKILL_OF: Record<ChallengeKind, Skill> = {
  listen: 'listening', meaning: 'reading', recall: 'vocabulary', spell: 'writing',
  type: 'writing', cloze: 'writing', speak: 'speaking', gap: 'grammar',
};

export function blank(sentence: string, target: string): string | null {
  const esc = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![A-Za-z])${esc}(?![A-Za-z])`, 'i');
  return re.test(sentence) ? sentence.replace(re, '_____') : null;
}

export function wordChallenge(word: Word, pool: readonly Word[], stage: number, opts: { mic: boolean; kind?: ChallengeKind; rnd?: () => number; passed?: readonly string[] }): Challenge {
  const rnd = opts.rnd ?? Math.random;
  // knowing a word by ear is not knowing how to write it: ask what has not been shown yet first
  const all = kindsFor(stage, word, opts.mic);
  const untried = all.filter((k) => !opts.passed?.includes(k));
  const kinds = untried.length ? untried : all;
  let kind = opts.kind ?? kinds[Math.floor(rnd() * kinds.length)];
  const cloze = kind === 'cloze' ? blank(word.ex, word.en) : null;
  if (kind === 'cloze' && !cloze) kind = 'type';

  const base = { id: word.id, kind, skill: SKILL_OF[kind], level: word.level, word, answer: word.en };
  const choices = () => shuffle([word, ...distractors(word, pool, 3, rnd)], rnd);

  switch (kind) {
    case 'listen':
      return { ...base, prompt: 'Nghe và chọn đúng nghĩa', say: word.en, answer: word.id,
        options: choices().map((w) => ({ value: w.id, label: w.vi, icon: w.icon })) };
    case 'meaning':
      return { ...base, prompt: word.en, say: word.en, answer: word.id,
        options: choices().map((w) => ({ value: w.id, label: w.vi, icon: w.icon })) };
    case 'recall':
      return { ...base, prompt: `${word.icon} ${word.vi}`.trim(),
        options: choices().map((w) => ({ value: w.en, label: w.en })) };
    case 'spell': {
      const letters = word.en.split('');
      const extra = shuffle('aeiourstnl'.split(''), rnd).slice(0, 2);
      return { ...base, prompt: `${word.icon} ${word.vi}`.trim(), say: word.en, tiles: shuffle([...letters, ...extra], rnd) };
    }
    case 'cloze':
      return { ...base, prompt: cloze! };
    case 'speak':
      return { ...base, prompt: word.en, say: word.en };
    default:
      return { ...base, prompt: `${word.icon} ${word.vi}`.trim() };
  }
}

export function drillChallenge(d: Drill, rnd = Math.random): Challenge {
  return {
    id: d.id, kind: 'gap', skill: 'grammar', level: d.level, drill: d, prompt: d.prompt, answer: d.answer,
    options: shuffle([d.answer, ...d.wrong], rnd).map((v) => ({ value: v, label: v })),
  };
}

const SPELLING: [RegExp, string][] = [[/\bapologize/g, 'apologise'], [/\bfavorite/g, 'favourite'], [/\bneighbor/g, 'neighbour'], [/\bcolor/g, 'colour'], [/\bgray\b/g, 'grey'], [/\bmom\b/g, 'mum'], [/\bmother\b/g, 'mum'], [/\bfather\b/g, 'dad'], [/\bharbor/g, 'harbour'], [/\brealize/g, 'realise']];

export function normalize(s: string): string {
  const base = s.toLowerCase().replace(/[’']/g, "'").replace(/[.,!?;:"]/g, '').replace(/\s+/g, ' ').trim();
  return SPELLING.reduce((t, [from, to]) => t.replace(from, to), base);
}

export function isCorrect(c: Challenge, given: string): boolean {
  if (c.kind === 'speak') {
    // Speech recognisers add articles and homophones; accept the target appearing as whole words.
    return ` ${normalize(given)} `.includes(` ${normalize(c.answer)} `);
  }
  return normalize(given) === normalize(c.answer);
}
