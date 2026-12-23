export const LEVELS = ['PreA1', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Level = (typeof LEVELS)[number];

export const SKILLS = ['listening', 'speaking', 'reading', 'writing', 'vocabulary', 'grammar'] as const;
export type Skill = (typeof SKILLS)[number];

/** Places that exist in the 3D world. Content may only reference these ids. */
export const SPOTS = [
  'dock', 'boat', 'harbor_crates', 'fish_stall',
  'fountain', 'market_stall', 'cafe', 'red_house', 'blue_house', 'bench', 'well',
  'garden', 'barn', 'apple_tree',
  'forest_gate', 'campfire', 'old_bridge', 'pond',
  'library', 'clock_tower', 'town_hall',
  'lighthouse', 'cliff', 'stone_circle',
] as const;
export type SpotId = (typeof SPOTS)[number];

export const ZONES = ['harbor', 'village', 'farm', 'forest', 'town', 'lighthouse'] as const;
export type ZoneId = (typeof ZONES)[number];

export interface Word {
  id: string;          // 'w_apple' — unique, stable (used in save files)
  en: string;          // 'apple'  (word or short phrase)
  vi: string;          // 'quả táo'
  level: Level;
  topic: string;       // 'food', 'home', ...
  icon: string;        // one emoji that depicts it, '' if not depictable
  ex: string;          // example sentence in English using `en` verbatim
  exVi: string;        // Vietnamese translation of the example
  /** Set only for concrete things that stand in the 3D world as grey objects to re-colour. */
  zone?: ZoneId;
}

/** A grammar / usage question. */
export interface Drill {
  id: string;          // 'g_be_01'
  level: Level;
  point: string;       // grammar point key, e.g. 'be-present'
  prompt: string;      // sentence with ___ for the gap
  answer: string;
  wrong: string[];     // 2-3 plausible distractors
  explainVi: string;   // why, in simple Vietnamese
  explainEn: string;   // same, in simple English (shown to B2+ players)
}

export interface Npc {
  id: string;
  name: string;
  roleVi: string;
  spot: SpotId;
  personality: string;
  greet: Line;
  look: { skin: string; hair: string; top: string; bottom: string; hat?: 'cap' | 'straw' | 'wizard' | 'bun' };
}

export interface Line { en: string; vi: string; }

export type Step =
  /** NPC talks; if `choices`, the player must pick the fitting reply (index `answer`). */
  | { type: 'dialogue'; lines: Line[]; choices?: Line[]; answer?: number; explainVi?: string;
      /** what the neighbour says back to the fitting reply, and to any other */
      right?: Line; wrong?: Line }
  /** Practise specific words / grammar drills. */
  | { type: 'practice'; words?: string[]; drills?: string[]; intro: Line }
  /** Listen/read an instruction and walk to the right place in the world. */
  | { type: 'find'; instruction: Line; spot: SpotId;
      /** a word the player carries there, and what is said on delivery */
      carry?: string; done?: Line }
  /** Customers order by voice; player picks exactly the ordered word-items (with quantity). */
  | { type: 'serve'; orders: { say: Line; items: { word: string; qty: number }[] }[]; menu: string[] }
  /** Put sentences (recipe, instructions, story) into the right order. `steps` is the correct order. */
  | { type: 'sequence'; title: Line; steps: Line[];
      /** which words give the order away */
      explainVi?: string }
  /** Build a sentence from shuffled words. */
  | { type: 'build'; prompt: Line; answer: string }
  /** Detective: read clues, answer a comprehension question. */
  | { type: 'mystery'; title: Line; clues: Line[]; question: Line; options: Line[]; answer: number; explainVi: string;
      /** for each option, what in the clues speaks against it; empty for the answer */
      whyNot?: string[] }
  /** Free writing with objective checks (no AI grading): must contain each required phrase. */
  | { type: 'write'; prompt: Line; mustInclude: string[]; minWords: number; sample: string;
      /** below B1: fixed text with choice lists in between; '*' marks a grammatically wrong choice */
      frame?: (string | string[])[] };

export interface Quest {
  id: string;
  npc: string;
  level: Level;
  main: boolean;
  title: Line;
  hookVi: string;          // one-line story hook shown in quest log
  requires: string[];      // quest ids
  steps: Step[];
  reward: { coins: number; xp: number; item?: string };
  outro: Line[];
}

/** Ambient one-liners an NPC says as you walk past, by time of day. */
export interface Chatter { npc: string; day: Line[]; night: Line[]; rain: Line[]; }

/** A "lost page": a short graded reading hidden somewhere on the island. */
export interface Page {
  id: string;            // 'p_01'
  level: Level;
  zone: ZoneId;
  title: Line;
  lines: Line[];         // 3-8 sentences
  question: Line;
  options: Line[];       // exactly 3
  answer: number;
  explainVi: string;
}
