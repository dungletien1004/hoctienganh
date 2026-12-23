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
