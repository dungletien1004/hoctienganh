/** Friendship with the islanders: help someone with their game or their quests and they open up. */
import { STORIES, type Story } from '../content/stories';
import type { Quest } from '../content/types';
import type { SaveData } from '../core/save';
import type { GameId } from './daily';

/** Whose game it is: the same games as in the corner, asked for by the person they belong to. */
export const HOST: Record<GameId, string> = {
  race: 'n_marlo', gate: 'n_marlo', guest: 'n_marlo',
  mystery: 'n_pip', secret: 'n_pip', pairs: 'n_pip',
  market: 'n_suri', radio: 'n_suri',
  kitchen: 'n_nana', dictation: 'n_nana',
  store: 'n_rosa', groups: 'n_rosa',
  lost: 'n_fern',
  order: 'n_quill', journal: 'n_odile', lamp: 'n_bram', tower: 'n_ione', momo: 'n_fern', messenger: 'n_odile', tact: 'n_quill',
};

/** Points at which the first, second and third story open. */
export const STORY_AT = [2, 5, 9];
const QUEST_POINTS = 2;

export function friendship(s: SaveData, npc: string, quests: readonly Quest[]): number {
  return (s.friends.games[npc] ?? 0) + QUEST_POINTS * quests.filter((q) => q.npc === npc && s.questsDone.includes(q.id)).length;
}

export function storiesOf(s: SaveData, npc: string, quests: readonly Quest[]): { open: Story[]; next: number | null } {
  const points = friendship(s, npc, quests);
  const all = STORIES.filter((x) => x.npc === npc);
  const n = STORY_AT.filter((at) => points >= at).length;
  return { open: all.slice(0, n), next: n < all.length ? STORY_AT[n] - points : null };
}

export const hasNews = (s: SaveData, npc: string, quests: readonly Quest[]) => storiesOf(s, npc, quests).open.some((x) => !s.friends.read.includes(x.id));

/** What a true friend gives for the yard by the harbor, and what they say with it. */
export const KEEPSAKE: Record<string, { word: string; say: string }> = {
  n_marlo: { word: 'w_compass', say: 'So you can always find your way back.' },
  n_pip: { word: 'w_map', say: 'I drew the secret places on it. Don’t tell!' },
  n_suri: { word: 'w_bucket', say: 'It has carried ten thousand fish. Now it is yours.' },
  n_nana: { word: 'w_recipe', say: 'Nobody else has this recipe, dear.' },
  n_rosa: { word: 'w_seed', say: 'Water it. Even when nobody is looking.' },
  n_fern: { word: 'w_owl', say: 'I carved it myself. It only watches.' },
  n_quill: { word: 'w_book', say: 'You may write in this one. I shall try not to look.' },
  n_odile: { word: 'w_statue', say: 'A small thank-you from the town. It is not in the budget.' },
  n_bram: { word: 'w_clock', say: 'It runs two minutes slow, like the rest of us.' },
  n_ione: { word: 'w_lantern', say: 'If the big light ever goes out, light this.' },
};

/** Handed over once all three stories have been heard; null if not yet, or already standing in the yard. */
export function takeKeepsake(s: SaveData, npc: string): { word: string; say: string } | null {
  const all = STORIES.filter((x) => x.npc === npc), gift = KEEPSAKE[npc];
  if (!all.every((x) => s.friends.read.includes(x.id)) || s.yard.includes(gift.word)) return null;
  s.yard.push(gift.word);
  return gift;
}
