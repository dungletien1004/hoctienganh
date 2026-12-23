/** One question a day: pick it, check the shape of the answer, find the word it practised. */
import { FRAMES, QUESTIONS, type Question } from '../content/journal';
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
  .replace(/\bname's\b/g, 'name is').replace(/\bfavorite\b/g, 'favourite').replace(/\bcolor\b/g, 'colour')
  .replace(/\bi'm\b/g, 'i am').replace(/\bit's\b/g, 'it is').replace(/\bi'd\b/g, 'i would').replace(/\bi'll\b/g, 'i will')
  .replace(/\bi've\b/g, 'i have').replace(/\bthere's\b/g, 'there is').replace(/\bcan't\b|\bcannot\b/g, 'can not').replace(/\bwon't\b/g, 'will not')
  .replace(/n't\b/g, ' not');

const MIN_WORDS = [3, 3, 4, 7, 9, 11, 12];

/**
 * ok: it opens as asked and nothing in it looks wrong. unsure: it reads like a sentence, but the machine cannot vouch for it.
 * start, short, link: something to add. broken: words that cannot stand together.
 */
export type Verdict = 'ok' | 'unsure' | 'start' | 'short' | 'link' | 'broken';

const ARTICLES = ['a', 'an', 'the'];
const LITTLE = ['of', 'to', 'in', 'on', 'at', 'for', 'from', 'with', 'by', 'and', 'or', 'but', 'because', 'is', 'are', 'was', 'were', 'am', 'be', 'do', 'does', 'did', 'have', 'has', 'had', 'not', 'will', 'would', 'can',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'us', 'them', 'my', 'your', 'his', 'her', 'our', 'their', 'went', 'go', 'a', 'an', 'the'];
/** a sentence cannot stop on these */
const OPEN_END = [...ARTICLES, 'my', 'your', 'our', 'their', 'and', 'or', 'but', 'because', 'very', 'i'];
/** first words that a whole sentence of one's own may begin with */
const STARTERS = new Set(['i', 'my', 'it', 'the', 'we', 'he', 'she', 'they', 'you', 'there', 'this', 'that', 'these', 'those', 'if', 'when', 'in', 'on', 'at', 'because', 'yes', 'no', 'a', 'an', 'our', 'his', 'her', 'their', 'what', 'one', 'some', 'most', 'many', 'people',
  'sometimes', 'usually', 'yesterday', 'today', 'tomorrow', 'last', 'every', 'although', 'though', 'while', 'as', 'after', 'before', 'by', 'to', 'for', 'perhaps', 'maybe', 'probably', 'honestly', 'personally', 'looking', 'nothing', 'nobody', 'everyone', 'having', 'with',
  'not', 'absolutely', 'definitely', 'certainly', 'of', 'both', 'neither', 'either', 'from', 'being', 'since', 'so', 'well', 'actually', 'frankly', 'generally', 'often', 'always', 'never', 'anyone', 'somebody', 'someone', 'everything', 'something', 'children', 'friends', 'parents', 'all', 'any', 'few', 'more', 'less', 'without', 'during', 'until', 'once', 'even', 'just', 'only', 'let', 'how', 'why', 'where', 'who', 'whether', 'phones', 'fame', 'unknown', 'famous']);
/** a whole sentence has somebody or something in it that does something: "unknown, without a doubt" is let by as well, a bare list of things is not */
const DOING = /\b(?:i|you|he|she|it|we|they|that|which|who|is|are|was|were|am|be|have|has|had|do|does|did|can|could|will|would|should|may|might|must|make|makes|made|help|helps|want|like|love|need|think|feel)\b/;

/** the plain form and the past of common verbs, where the two differ and neither is another word: "had say", "can went" */
const BARE = new Set(['say', 'look', 'go', 'eat', 'see', 'take', 'give', 'write', 'speak', 'know', 'make', 'buy', 'think', 'tell', 'forget', 'begin', 'choose', 'bring', 'teach', 'lose', 'meet', 'feel', 'become', 'save', 'finish']);
const PAST = new Set(['said', 'went', 'ate', 'saw', 'took', 'gave', 'wrote', 'spoke', 'knew', 'made', 'bought', 'thought', 'told', 'forgot', 'began', 'chose', 'brought', 'taught', 'met', 'became']);
/** things that come one by one: "I have dog" wants its little word */
const ONE = new Set('dog cat bird horse cow pig rabbit duck house car bike boat book pen pencil bag box hat shirt dress phone computer table chair bed door window key cup ball toy brother sister friend teacher garden tree flower apple banana orange egg sandwich ticket letter camera'.split(' '));
/** "does she have", "make him do" */
const ASKS = ['does', 'did', 'do', 'can', 'could', 'will', 'would', 'should', 'may', 'might', 'must', 'let', 'make', 'made', 'help', 'that', 'not', 'if', 'insist', 'suggest'];

/** The pair of words that cannot stand side by side, or null. Only what is never right in any sentence is named here. */
export function clash(answer: string): string | null {
  const w = expand(answer).split(' ');
  for (let i = 0; i < w.length; i++) {
    const next = w[i + 1];
    if (next === undefined) return OPEN_END.includes(w[i]) && !(w[i] === 'i' && w.length > 3) ? w[i] : null;
    if (ARTICLES.includes(w[i]) && LITTLE.includes(next)) return `${w[i]} ${next}`;
    if (w[i] === 'a' && /^(a|e|i|o)/.test(next) && !/^(one|once|uni|eu|used)/.test(next)) return `a ${next}`;
    if (w[i] === next && !['that', 'had', 'very', 'really', 'no'].includes(next)) return `${w[i]} ${next}`;
    if (['we', 'they', 'you'].includes(w[i]) && ['was', 'is', 'has', 'does'].includes(next) && !['of', 'and', 'with', 'to'].includes(w[i - 1])) return `${w[i]} ${next}`;
    if (['he', 'she', 'it'].includes(w[i]) && ['are', 'have', 'do'].includes(next) && !ASKS.includes(w[i - 1])) return `${w[i]} ${next}`;
    if (['he', 'she', 'it'].includes(w[i]) && BARE.has(next) && !ASKS.includes(w[i - 1]) && !(ASKS.includes(w[i - 2]) || w[i - 1] === 'and')) return `${w[i]} ${next}`;
    if (['have', 'has', 'had', 'want', 'wants', 'need', 'needs', 'see', 'saw', 'buy', 'bought', 'like'].includes(w[i]) && ONE.has(next) && [undefined, 'and', 'in', 'at', 'on', 'because', 'but', 'every', 'with'].includes(w[i + 2])) return `${w[i]} ${next}`;
    if (w[i] === 'to' && ['have', 'has', 'had', 'want', 'wants', 'wanted', 'need', 'going', 'like', 'love', 'tried'].includes(w[i - 1]) && (PAST.has(next) || (/[^e]ed$/.test(next) && next.length > 4))) return `to ${next}`;
    if (['have', 'has', 'had'].includes(w[i]) && BARE.has(next)) return `${w[i]} ${next}`;
    const modal = ['can', 'will', 'would', 'should', 'could', 'must'].includes(w[i]), after = next === 'not' ? w[i + 2] ?? '' : next;
    if (modal && (PAST.has(after) || (/[^e]ed$/.test(after) && after.length > 4 && !['shed', 'embed'].includes(after)) || after === 'to')) return next === 'not' ? `${w[i]} not ${after}` : `${w[i]} ${after}`;
    // "I very like it": the Vietnamese order
    if (next === 'very' && ['i', 'we', 'they', 'you', 'he', 'she'].includes(w[i]) && /^(?:like|love|want|enjoy|hate|need|miss)s?$/.test(w[i + 2] ?? '')) return `very ${w[i + 2]}`;
    if (['am', 'is', 'are', 'was', 'were'].includes(w[i]) && BARE.has(next)) return `${w[i]} ${next}`;
    // "is always look", "would rather to be", "when eat", "because yes"
    if (['am', 'is', 'are', 'was', 'were'].includes(w[i]) && ['always', 'often', 'usually', 'never', 'sometimes'].includes(next) && BARE.has(w[i + 2])) return `${w[i]} ${next} ${w[i + 2]}`;
    if (w[i] === 'would' && next === 'rather' && w[i + 2] === 'to') return 'rather to';
    if (['when', 'while'].includes(w[i]) && BARE.has(next)) return `${w[i]} ${next}`;
    if (w[i] === 'because' && ['yes', 'no'].includes(next) && i + 2 === w.length) return `because ${next}`;
    if (['people', 'children'].includes(w[i]) && ['is', 'was', 'has', 'does'].includes(next) && [undefined, 'yes', 'no', 'because', 'that', 'when', 'if', 'but', 'most', 'many', 'some'].includes(w[i - 1])) return `${w[i]} ${next}`;
    if (w[i] === 'i' && w[i - 1] !== 'and' && ['is', 'are', 'has', 'does'].includes(next)) return `I ${next}`;
  }
  return null;
}

/** verbs whose past is another word or ends in -ed: "Yesterday I eat rice" is the slip a Vietnamese speaker makes most */
const NOW = new Set([...BARE, 'play', 'watch', 'visit', 'cook', 'drink', 'have', 'get', 'come', 'sleep', 'study', 'work', 'clean', 'walk', 'help', 'do', 'am', 'is', 'are', 'run', 'swim', 'want', 'like', 'need', 'stay', 'talk', 'listen', 'learn', 'find', 'leave']);
const THEN = '(?:yesterday|last (?:night|weekend|week|month|year|summer|sunday|monday|tuesday|wednesday|thursday|friday|saturday)|(?:a|one|two|three|\\d+) (?:day|week|month|year)s? ago)';
/** A verb left in the present although the sentence, or the question, is about a time that is over. */
export function notPast(answer: string, asked = ''): string | null {
  const t = expand(answer), over = new RegExp(`\\b${THEN}\\b`), about = over.test(expand(asked)) || /\bdid you\b/.test(expand(asked));
  // only the first thing said, right beside its time: later parts may well be about now
  // "the bad word I say with my mother yesterday": the time closes the clause the verb stands in
  const late = t.match(new RegExp(`\\b(i|we|they) (\\w+)((?: (?!i |he |she |we |they |it |you |that |because |but |and )\\w+){0,8}) ${THEN}$`));
  if (late && NOW.has(late[2]) && !['am', 'is', 'are', 'like', 'want', 'need', 'have'].includes(late[2])) return `${late[1]} ${late[2]}`;
  const m = t.match(new RegExp(`^(?:${THEN} )?(i|we|they|my \\w+) (\\w+)\\b(.*)$`));
  if (!m || !NOW.has(m[2])) return null;
  return over.test(t.slice(0, t.indexOf(m[1]))) || (new RegExp(`${THEN}$`).test(m[3]) && !/ (?:i|he|she|we|they|it|you|that) /.test(m[3])) || (about && !/ (?:now|every|always|usually|often|because|but)\b/.test(m[3])) ? `${m[1]} ${m[2]}` : null;
}

/** Everything written on the island that a player may borrow, for telling a real word from a slip of the fingers. */
export function vocabulary(texts: readonly string[]): ReadonlySet<string> {
  return new Set(texts.flatMap((t) => expand(t).split(' ')));
}
const stems = (w: string) => [w, w.replace(/s$/, ''), w.replace(/es$/, ''), w.replace(/ies$/, 'y'), w.replace(/e?d$/, ''), w.replace(/ed$/, 'e'), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/(.)\1ing$/, '$1'), w.replace(/(.)\1ed$/, '$1'), w.replace(/ly$/, ''), w.replace(/er$/, '')];
/** Words the island has never seen. A capital in the middle of a sentence is taken for a name. */
export const strange = (answer: string, known: ReadonlySet<string>) => {
  const names = new Set((answer.match(/(?<=\s)[\p{Lu}][\p{L}]+/gu) ?? []).flatMap((x) => plain(x).split(' ')));
  return expand(answer).split(' ').filter((w) => !names.has(w) && !/^\d+$/.test(w) && !stems(w).some((x) => known.has(x)));
};
/** After these a bare name of a thing cannot follow: "had not banana", "can table". */
const HELPERS = /\b(?:can|will|would|should|must|could|to|not|never) (\w+)/g;

/**
 * The opening, the length and what plainly cannot be English are checked. Whether it is true, or good, is not:
 * where that leaves a doubt the answer is "unsure", and the player is told so instead of being praised.
 */
export function checkAnswer(q: Question, answer: string, known?: ReadonlySet<string>, things?: ReadonlySet<string>): Verdict {
  const text = expand(answer).replace(/^(yes|no) (?=i )/, '');
  const whole = expand(answer);
  if (clash(answer) || notPast(answer, q.en)) return 'broken';
  const opening = q.open.map(expand).find((o) => [text, whole].some((t) => t === o || t.startsWith(`${o} `)));
  const count = whole.split(' ').length, least = MIN_WORDS[LEVELS.indexOf(q.level)];
  if (opening === undefined) {
    // from A2 on people answer in ways nobody has thought of: a whole sentence of known words is let through, without a verdict on it
    // whichever way it begins, a sentence with somebody doing something in it is an answer; one or two words the island has not seen are no reason to refuse it
    const odd = known ? strange(answer, known).length : 0;
    const free = LEVELS.indexOf(q.level) >= 2 && (DOING.test(whole) || STARTERS.has(whole.split(' ')[0])) && odd <= count / 5;
    // a good beginning that stops too soon is told that, and not that it began the wrong way
    return !free ? 'start' : count >= Math.max(5, least - 3) ? 'unsure' : 'short';
  }
  if (count <= opening.split(' ').length || count < Math.min(least, 7)) return 'short';
  if (q.must && !q.must.some((m) => ` ${whole} `.includes(` ${m} `))) return 'link';
  if (known && strange(answer, known).length) return 'unsure';
  if (things && [...whole.matchAll(HELPERS)].some((x) => things.has(x[1]))) return 'unsure';
  // a long answer has room for mistakes no list of words can find
  return LEVELS.indexOf(q.level) >= 3 && whole !== expand(q.sample) ? 'unsure' : 'ok';
}

/** The sentence with its gap filled, for a player who is given one. */
export const frameOf = (q: Question) => FRAMES[q.id];
export const fillFrame = (frame: string, word: string) => frame.replace('___', word.trim());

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
