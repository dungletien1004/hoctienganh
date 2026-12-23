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
export const ALSO: Record<string, string[]> = {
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
  // two places in one sentence: often either may come first
  'we walk across the bridge over the river': ['we walk over the bridge across the river', 'we walk over the river across the bridge', 'we walk across the river over the bridge', 'across the bridge we walk over the river'],
  'i buy things at the shop on the corner': ['i buy things on the corner at the shop', 'at the shop on the corner i buy things'],
  'look out of the window at the garden': ['look at the garden out of the window'],
  'look at the clock to see the time': ['to see the time look at the clock'],
  'he threw a flat stone and it jumped on the water': ['he threw a flat stone on the water and it jumped', 'on the water he threw a flat stone and it jumped'],
  'he put a stamp on the letter and posted it': ['he posted the letter and put a stamp on it'],
  'water shoots up from the fountain in the square': ['water from the fountain in the square shoots up', 'water from the fountain shoots up in the square', 'in the square water shoots up from the fountain', 'up from the fountain in the square shoots water'],
  'sit on the bench with me': ['sit with me on the bench'],
  'he puts ham between two slices of bread to make a sandwich': ['to make a sandwich he puts ham between two slices of bread'],
  'a long orange carrot grows under the ground': ['under the ground a long orange carrot grows', 'under the ground grows a long orange carrot'],
  'the corn has rows of yellow seeds on a long cob': ['the corn has yellow rows of seeds on a long cob', 'the corn on a long cob has rows of yellow seeds'],
  'the rabbit hops and has long ears': ['the rabbit has long ears and hops'],
  'the pig is pink and says oink': ['the pig says oink and is pink'],
  'flowers grow in the garden': ['in the garden flowers grow', 'in the garden grow flowers'],
  'a fish swims in the sea': ['in the sea a fish swims', 'in the sea swims a fish'],
  'a red flower is in the garden': ['in the garden is a red flower'],
  'a bird is on the roof': ['on the roof is a bird'],
  'sheep are in the field': ['in the field are sheep'],
  'we buy fish at the market': ['at the market we buy fish'],
  'children play in the square': ['in the square children play'],
  'frogs live in the pond': ['in the pond live frogs', 'in the pond frogs live'],
  'the farmer stores hay in the big barn': ['in the big barn the farmer stores hay'],
  'farmers gather their crops at harvest time': ['at harvest time farmers gather their crops'],
  'climb up the ladder to reach the roof': ['to reach the roof climb up the ladder'],
  'she carries water from the well in a bucket': ['she carries water in a bucket from the well', 'she carries in a bucket water from the well', 'in a bucket she carries water from the well'],
  'check the map to find the way': ['to find the way check the map'],
  'a yellow leaf fell from the branch': ['from the branch fell a yellow leaf', 'from the branch a yellow leaf fell'],
  'her boot left a deep footprint in the mud': ['in the mud her boot left a deep footprint'],
  'we cook food over the campfire': ['over the campfire we cook food'],
  'the clever fox has red fur and a bushy tail': ['the clever fox has a bushy tail and red fur'],
  'a forest is full of tall trees and wild animals': ['a forest is full of wild animals and tall trees', 'a wild forest is full of tall trees and animals', 'a wild forest is full of animals and tall trees'],
  'a male deer grows antlers on its head': ['on its head a male deer grows antlers'],
  'we are going on holiday soon': ['soon we are going on holiday', 'we are soon going on holiday'],
  'we walked along the beach': ['along the beach we walked'],
  'every night she writes her secrets in her diary': ['every night in her diary she writes her secrets', 'she writes in her diary her secrets every night', 'in her diary she writes her secrets every night', 'every night she writes in her diary her secrets'],
  'dad reads the news in the morning newspaper': ['in the morning newspaper dad reads the news'],
  'a journalist asked about the lamp': ['the journalist asked about a lamp'],
  'i heard a rumour about the keeper': ['i heard the rumour about a keeper'],
  'it was pure serendipity that i found the letter while looking for string': ['it was pure serendipity that while looking for string i found the letter', 'while looking for string it was pure serendipity that i found the letter'],
  'he sat on the cliff to contemplate what he had done': ['to contemplate what he had done he sat on the cliff'],
  'the boat allegedly sank that night': ['that night the boat allegedly sank', 'allegedly the boat sank that night', 'the boat sank allegedly that night'],
  'the captain records each day at sea in the ship\'s logbook': ['in the ship\'s logbook the captain records each day at sea', 'each day at sea the captain records in the ship\'s logbook'],
  'a warning beacon flashes on the cliff to guide ships': ['on the cliff a warning beacon flashes to guide ships', 'to guide ships a warning beacon flashes on the cliff', 'a warning beacon on the cliff flashes to guide ships'],
  'i inadvertently deleted the file while tidying up': ['while tidying up i inadvertently deleted the file', 'i deleted the file inadvertently while tidying up', 'inadvertently i deleted the file while tidying up'],
  'he has held a grudge against the mayor for years': ['for years he has held a grudge against the mayor', 'he has for years held a grudge against the mayor'],
  'it is hard to reconcile after ten years': ['after ten years it is hard to reconcile'],
  'nana remained steadfast in her support for ten long years': ['for ten long years nana remained steadfast in her support'],
  'she received the news with equanimity': ['with equanimity she received the news'],
  'he left ostensibly to buy rope': ['ostensibly he left to buy rope', 'he ostensibly left to buy rope'],
  'shouting will only exacerbate the problem': ['only shouting will exacerbate the problem'],
  'only words can restore the colours': ['words can only restore the colours', 'words only can restore the colours'],
  'the ferry was damaged and subsequently sold': ['the ferry was damaged and sold subsequently', 'the ferry was subsequently damaged and sold', 'the ferry was sold and subsequently damaged', 'subsequently the ferry was damaged and sold'],
  'he listened with compassion and did not judge her': ['with compassion he listened and did not judge her', 'he did not judge her and listened with compassion'],
  'her voice was full of remorse': ['full of remorse was her voice'],
  'there was an ineffable sadness in the room': ['in the room there was an ineffable sadness'],
  'you cannot withhold evidence from the court': ['from the court you cannot withhold evidence', 'you cannot withhold the evidence from court'],
  'the lighthouse keeper has not spoken for years': ['for years the lighthouse keeper has not spoken', 'the lighthouse keeper has for years not spoken'],
  'we climbed two hundred steps to the top of the tower': ['to the top of the tower we climbed two hundred steps'],
  'there is a reason for everything': ['for everything there is a reason'],
  'there is no budget for repairs': ['for repairs there is no budget'],
  'go straight for two minutes': ['for two minutes go straight'],
  'turn left at the well': ['at the well turn left'],
  'you can borrow books from the library': ['from the library you can borrow books'],
  'people are most vulnerable when they are grieving': ['when they are grieving people are most vulnerable'],
  'the truth will emerge in the fullness of time': ['in the fullness of time the truth will emerge'],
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
  if (by && !/^(?:is|are|was|were)\b/.test(by[2])) out.push(`${by[1]} ${by[3]} ${by[2]}`);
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

/** The pieces of a sentence with "a" and "the" changed over: "the candle glows inside a paper lantern" is as good as the other way round. */
export function littleWordsSwapped(given: string, ex: string): boolean {
  const g = heard(given), bare = (s: string) => s.replace(/\b(?:a|an|the)\b/g, '#');
  return g !== heard(ex) && bare(g) === bare(heard(ex)) && !/\ba [aeio]|\ban [^aeiou]/.test(g);
}

/** The same sentence, however it was written down: 10 or ten, harbor or harbour, I'm or I am, capitals and full stops aside. */
export const sameSentence = (a: string, b: string): boolean => heard(a) === heard(b);
