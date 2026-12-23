/** Which typed or assembled sentences count as the same one: other right orders, and other ways of writing it down. */
import { plain } from '../game/daily';
import { normalize } from './challenge';

/** when it happens: a phrase that may stand at either end of a statement */
const WHEN = '(?:every (?:day|morning|evening|night|week|year)|today|tonight|yesterday|now|this (?:year|morning|week)|last (?:night|week|year)|in the (?:morning|afternoon|evening)|in (?:winter|spring|summer|autumn)'
  + '|at (?:night|dawn|noon|halloween|christmas|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)|on (?:my birthday|(?:mon|tues|wednes|thurs|fri|satur|sun)days?)|after (?:lunch|dinner|school|work)|for (?:lunch|breakfast|dinner)|together)';
const SUBJECT = '(?:i|we|it|you|he|she|they|the|my|our|this|there|a|an)';
const TAIL = new RegExp(`^(${SUBJECT} .+) (${WHEN})$`);
const HEAD = new RegExp(`^(${WHEN}) (${SUBJECT} .+)$`);
/** `plain` form of an example, and the other orders no rule below finds */
const ALSO: Record<string, string[]> = {
  'suddenly the light went out': ['the light suddenly went out', 'the light went out suddenly'],
  'unfortunately the ink has faded': ['the ink has unfortunately faded', 'the ink has faded unfortunately'],
  'everyone makes a mistake sometimes': ['sometimes everyone makes a mistake', 'everyone sometimes makes a mistake'],
  'the fog will eventually lift': ['eventually the fog will lift', 'the fog will lift eventually'],
  'he finally had to acknowledge his mistake': ['finally he had to acknowledge his mistake'],
  'read the sign carefully': ['carefully read the sign'],
  'the old man walks slowly': ['slowly the old man walks'],
  'someone deliberately put out the light': ['someone put out the light deliberately', 'someone put the light out deliberately', 'someone deliberately put the light out'],
  'take your medicine after lunch': ['after lunch take your medicine'],
  'water the plant in the pot every day': ['every day water the plant in the pot'],
  'i work five days a week': ['five days a week i work'],
  'languages evolve over time': ['over time languages evolve'],
  'the gulls and horns made a cacophony at dawn': ['the horns and gulls made a cacophony at dawn', 'at dawn the gulls and horns made a cacophony'],
  'my name is lan': ['lan is my name'],
  'the light suddenly went out': ['suddenly the light went out'],
};

/** The other orders of a sentence that are just as right, in the form `plain` gives. */
export function otherOrders(ex: string): string[] {
  if (ex.includes('?')) return [];
  const t = plain(ex), out = [...(ALSO[t] ?? [])];
  if (t.startsWith('please ')) out.push(`${t.slice(7)} please`);
  if (t.endsWith(' please')) out.push(`please ${t.slice(0, -7)}`);
  const tail = t.match(TAIL), head = t.match(HEAD);
  if (tail) out.push(`${tail[2]} ${tail[1]}`);
  if (head) out.push(`${head[2]} ${head[1]}`);
  // "Although it was late, we stayed": the first part may come last
  const [, first, rest] = ex.match(/^((?:although|after|in|if|when) [^,;.]+), ([^,;.]+)[.!]?$/i) ?? [];
  if (first) out.push(plain(`${rest} ${first}`));
  // "Pip is my friend", "There is a map on the wall"
  const is = t.match(/^(?!(?:i|he|she|it|this|that|we|they|you) )(\w+) is (my \w+(?: \w+)?)$/), there = t.match(/^(there is .+) ((?:in|on) the \w+)$/);
  if (is) out.push(`${is[2]} is ${is[1]}`);
  if (there) out.push(`${there[2]} ${there[1]}`);
  // "The frog says ribbit by the pond": the place may belong to the frog instead
  const by = t.match(/^(the \w+) (.+) ((?:by|near|in|on|under|behind) the \w+)$/);
  if (by && !/^(?:is|are|was|were) /.test(by[2])) out.push(`${by[1]} ${by[3]} ${by[2]}`);
  // "a cat and a dog", "red and sweet"
  const two = t.match(/^(.+? )((?:an? )?\w+) and ((?:an? )?\w+)$/);
  if (two) out.push(`${two[1]}${two[3]} and ${two[2]}`);
  const some = t.match(/^(i|we|you|he|she|they) sometimes (.+)$/) ?? t.match(/^sometimes (i|we|you|he|she|they) (.+)$/);
  if (some) out.push(`sometimes ${some[1]} ${some[2]}`, `${some[1]} sometimes ${some[2]}`, `${some[1]} ${some[2]} sometimes`);
  return [...new Set(out)].filter((o) => o !== t);
}

const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const spell = (n: number): string => (n <= 20 ? NUM[n] : n < 100 ? `${TENS[Math.floor(n / 10)]}${n % 10 ? ` ${NUM[n % 10]}` : ''}` : n < 1000 && n % 100 === 0 ? `${NUM[n / 100]} hundred` : String(n));
const SHORT: [RegExp, string][] = [[/\bcan't\b/g, 'cannot'], [/\bcan not\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/n't\b/g, ' not'], [/'m\b/g, ' am'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'],
  // 's is only short for "is" after these: elsewhere it may say whose
  [/\b(it|he|she|that|what|where|who|there|here|how)'s\b/g, '$1 is'], [/\blet's\b/g, 'let us']];
const heard = (s: string) => normalize(SHORT.reduce((t, [from, to]) => t.replace(from, to), plain(s.replace(/[éÉ]/g, 'e')).replace(/\b\d+\b/g, (d) => spell(+d))));

/** The same sentence, however it was written down: 10 or ten, harbor or harbour, I'm or I am, capitals and full stops aside. */
export const sameSentence = (a: string, b: string): boolean => heard(a) === heard(b);
