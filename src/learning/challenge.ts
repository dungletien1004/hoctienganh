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
  ['however', 'nevertheless'], ['regret', 'remorse'], ['grudge', 'resentment'], ['conceal', 'hide'], ['reliable', 'plausible'],
  ['desolate', 'abandoned'], ['taciturn', 'laconic'], ['find', 'discover'], ['arrive', 'come'], ['thorough', 'meticulous'], ['mitigate', 'assuage'],
  ['lugubrious', 'sonorous', 'wistful'], ['look', 'see'], ['carry', 'bring'], ['evening', 'night'], ['journey', 'adventure'], ['realise', 'recognise', 'discover'],
  ['nervous', 'afraid', 'worry'], ['obstinate', 'steadfast'], ['forest', 'tree'], ['investigate', 'look into'], ['eventually', 'subsequently'], ['repair', 'restore'],
  ['boat', 'ship', 'ferry'], ['house', 'home'], ['road', 'street', 'path'], ['rock', 'stone'], ['happy', 'glad'], ['big', 'large', 'huge'], ['small', 'little', 'tiny'], ['shop', 'store'], ['begin', 'start'], ['talk', 'say', 'speak', 'tell']];

/** the separate meanings in "đến, lại đây" or "đầu bếp; nấu ăn" */
const senses = (w: Word) => w.vi.replace(/\(.*?\)/g, '').split(/[,;]/).map((s) => s.trim()).filter(Boolean);
/** Two words that could both be the answer to the same question. */
export function near(a: Word, b: Word): boolean {
  const mine = senses(a);
  return senses(b).some((s) => mine.includes(s)) || SYNONYMS.some((g) => g.includes(a.en) && g.includes(b.en));
}

export function distractors(word: Word, pool: readonly Word[], n: number, rnd = Math.random): Word[] {
  const others = pool.filter((w) => w.id !== word.id && w.en !== word.en && !near(word, w));
  // a beginner choosing between "small", "busy" and "ubiquitous" is only tested on words they have never seen
  const same = shuffle(others.filter((w) => w.topic === word.topic && Math.abs(levelIndex(w.level) - levelIndex(word.level)) <= 1), rnd);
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
  // a picture beside one choice only would point at it: either every choice has one or none does
  const pictured = () => {
    const drawn = word.icon ? distractors(word, pool.filter((w) => w.icon && w.icon !== word.icon), 3, rnd) : [];
    const list = drawn.length === 3 ? shuffle([word, ...drawn], rnd) : choices();
    const all = list.every((w) => w.icon);
    return list.map((w) => ({ value: w.id, label: w.vi, icon: all ? w.icon : '' }));
  };

  switch (kind) {
    case 'listen':
      return { ...base, prompt: 'Nghe và chọn đúng nghĩa', say: word.en, answer: word.id, options: pictured() };
    case 'meaning':
      return { ...base, prompt: word.en, say: word.en, answer: word.id, options: pictured() };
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

const SPELLING: [RegExp, string][] = [[/\bapologize/g, 'apologise'], [/\bfavorite/g, 'favourite'], [/\bneighbor/g, 'neighbour'], [/\bcolor/g, 'colour'], [/\bgray\b/g, 'grey'], [/\bmom\b/g, 'mum'], [/\bharbor/g, 'harbour'], [/\brealiz/g, 'realis'],
  [/\brumor/g, 'rumour'], [/\bbehavior/g, 'behaviour'], [/\brecogniz/g, 'recognis'], [/\bscrutiniz/g, 'scrutinis']];

/** Typed from its Vietnamese meaning alone, a word may be answered with another that means the same. */
const ALSO_RIGHT: Record<string, string[]> = {
  mum: ['mother'], mother: ['mum'], dad: ['father'], father: ['dad'], say: ['speak'], speak: ['say'], ill: ['sick'], small: ['little'], big: ['large'], holiday: ['vacation'],
  grandmother: ['grandma', 'granny'], grandfather: ['grandpa', 'grandad'], shop: ['store'], cookie: ['biscuit'], stone: ['rock'], present: ['gift'], torch: ['flashlight'],
  coat: ['jacket'], bike: ['bicycle'], picture: ['photo', 'painting'], rubbish: ['trash', 'garbage'], cup: ['glass', 'mug'], happy: ['glad'], fast: ['quick'], child: ['kid'],
  phone: ['telephone'], clock: ['watch'], lamp: ['light'], afraid: ['scared'], argument: ['quarrel'], quarrel: ['argument'], journey: ['trip'], path: ['trail'], house: ['home'],
  beautiful: ['pretty'], repair: ['fix'], hide: ['conceal'], conceal: ['hide'], hello: ['hi'], goodbye: ['bye'], 'thank you': ['thanks'], however: ['nevertheless'],
  nevertheless: ['however'], logbook: ['log'], road: ['street'],
};
/** in a gap the rest of the sentence has to go on being right: only things with two names can be swapped there, not "say" and "speak" */
const ANYWHERE = new Set(['stone', 'shop', 'rubbish', 'torch', 'bike', 'present', 'phone', 'mum', 'mother', 'dad', 'father', 'cookie', 'grandmother', 'grandfather', 'logbook']);
/** Right, but not the word the question had in mind. */
export const otherRight = (c: Challenge, given: string): boolean => (c.kind === 'type' || (c.kind === 'cloze' && ANYWHERE.has(c.answer))) && !!ALSO_RIGHT[c.answer]?.includes(normalize(given));

export function normalize(s: string): string {
  const base = s.toLowerCase().replace(/[’']/g, "'").replace(/[.,!?;:"]/g, '').replace(/\s+/g, ' ').trim();
  return SPELLING.reduce((t, [from, to]) => t.replace(from, to), base);
}

export function isCorrect(c: Challenge, given: string): boolean {
  if (c.kind === 'speak') {
    // Speech recognisers add articles and homophones; accept the target appearing as whole words.
    return ` ${normalize(given)} `.includes(` ${normalize(c.answer)} `);
  }
  // "log book" and "logbook" are the same word to anyone who typed it
  const bare = (s: string) => normalize(s).replace(/[ -]/g, '');
  return normalize(given) === normalize(c.answer) || ((c.kind === 'type' || c.kind === 'cloze') && bare(given) === bare(c.answer)) || otherRight(c, given);
}
