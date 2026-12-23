/** A game played out in the world: main.ts shows its panel and passes it what the player does. */
import type { SpotId } from '../content/types';
import type { Child } from './dom';

export interface Activity {
  /** what stands in the tracker while it runs */
  panel(): Child[];
  /** where to point the arrow, if anywhere */
  marker?(): SpotId | null;
  /** return true when the meeting belongs to this game */
  talk?(npcId: string): boolean;
  touch?(wordId: string): boolean;
  tick?(x: number, z: number): void;
}

export interface Host {
  redraw(): void;
  /** the game is over: reward it and take it off the tracker */
  /** `won` false pays only a little for having tried */
  end(line: string, won?: boolean): void;
  quit(): void;
}
