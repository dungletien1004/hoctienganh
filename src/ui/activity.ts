/** A game played out in the world: main.ts shows its panel and passes it what the player does. */
import type { Npc, SpotId } from '../content/types';
import type { Child } from './dom';

/** Someone the game puts into the world: a mark over a neighbour, or a visitor with a body of their own. */
export interface Actor {
  /** a neighbour to put `badge` over */
  npcId?: string;
  badge?: string;
  /** a visitor: stands beside `spot`, or walks behind the player when `follow` is set */
  spot?: SpotId;
  look?: Npc['look'];
  name?: string;
  follow?: boolean;
  /** the ferry sails in and waits off the end of the pier */
  ferry?: boolean;
}

export interface Activity {
  /** who the game shows in the world while it runs */
  actors?(): Actor[];
  /** what stands in the tracker while it runs */
  panel(): Child[];
  /** where to point the arrow, if anywhere */
  marker?(): SpotId | null;
  /** a point to send the arrow to when it is not one of the named spots */
  arrow?(): { x: number; z: number } | null;
  /** where to go next, for someone who has been lost for a while: main.ts turns the arrow on by itself */
  help?(): { spot: SpotId } | { x: number; z: number } | null;
  /** the arrow has just come on by itself: the answer being looked for counts as helped */
  helped?(): void;
  /** return true when the meeting belongs to this game */
  talk?(npcId: string): boolean;
  touch?(wordId: string): boolean;
  /** true while this game is waiting for that thing to be touched */
  wants?(wordId: string): boolean;
  /** what the button says over a thing this game wants touched, when "choose this" is not it */
  label?(wordId: string): string | null;
  tick?(x: number, z: number): void;
  /** what a right answer would be now: for the arrow that helps whoever is lost, and for the tests */
  asks?(): { word: string } | { stone: number } | null;
}

/** something got wrong in a round, listed at the end so that it can be heard again; `why` in plain Vietnamese */
export interface Missed { en: string; vi: string; why?: string }

export interface Host {
  /** where a word's thing stands on the island */
  where(wordId: string): { x: number; z: number } | null;
  redraw(): void;
  /** the game is over: reward it and take it off the tracker. `won` false pays only a little for having tried */
  end(line: string, won?: boolean, missed?: readonly Missed[]): void;
  quit(): void;
}
