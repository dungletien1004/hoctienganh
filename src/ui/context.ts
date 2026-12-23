/** What every screen needs: the save, the content, and a few language-aware helpers. */
import { LEVELS, type Drill, type Level, type Line, type Npc, type Quest, type Word } from '../content/types';
import type { SaveData } from '../core/save';
import { workingLevel, levelIndex } from '../learning/proficiency';
import { say } from '../audio/audio';
import { h } from './dom';

export interface Ctx {
  save: SaveData;
  words: readonly Word[];
  drills: readonly Drill[];
  npcs: readonly Npc[];
  quests: readonly Quest[];
  /** one game played easier (-1) or harder (+1) than the player's level; what is saved about the level does not change */
  shift?: number;
  /** persist and refresh the HUD and world */
  commit(): void;
}

/** the highest working level seen since the game was opened, for the save it was seen in */
let held: { created: number; placed: Level | null; at: number } | null = null;

/**
 * The level content is chosen at. It follows the answers upwards at once, but within one sitting it does not
 * come back down: a bad quarter of an hour should not show as being moved down a class. The next visit starts
 * from what the answers really say.
 */
export const level = (c: Ctx): Level => {
  const now = levelIndex(workingLevel(c.save.evidence, c.save.placed));
  if (!held || held.created !== c.save.created || held.placed !== c.save.placed) held = { created: c.save.created, placed: c.save.placed, at: now };
  held.at = Math.max(held.at, now);
  return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, held.at + (c.shift ?? 0)))];
};

/** How much Vietnamese support to show: fades out as ability grows. */
export function viMode(c: Ctx): 'show' | 'tap' | 'english' {
  const s = c.save.settings.viHints;
  if (s === 'always') return 'show';
  if (s === 'never') return 'english';
  const i = levelIndex(level(c));
  return i <= 1 ? 'show' : i <= 3 ? 'tap' : 'english';
}

export const speak = (c: Ctx, text: string) => say(text, c.save.settings.voiceRate);

export function speakButton(c: Ctx, text: string, label = '🔊') {
  return h('button', { class: 'speak', 'aria-label': 'Nghe', onclick: (e: Event) => { e.stopPropagation(); speak(c, text); } }, label);
}

/** An English line with audio and, depending on level, its Vietnamese meaning. */
export function lineEl(c: Ctx, line: Line, onHint?: () => void, hideVi = false) {
  const mode = hideVi && viMode(c) === 'show' ? 'tap' : viMode(c);
  const vi = h('div', { class: 'vi' }, line.vi);
  if (mode !== 'show') vi.hidden = true;
  return h('div', { class: 'line' },
    h('div', { class: 'en' }, speakButton(c, line.en), h('span', {}, line.en),
      mode === 'show' ? null : h('button', { class: 'ghost small', onclick: () => { vi.hidden = !vi.hidden; if (!vi.hidden) onHint?.(); } }, mode === 'tap' ? 'Dịch' : 'VI')),
    vi);
}
