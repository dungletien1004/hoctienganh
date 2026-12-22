/** What every screen needs: the save, the content, and a few language-aware helpers. */
import type { Drill, Level, Line, Npc, Quest, Word } from '../content/types';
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
  /** persist and refresh the HUD and world */
  commit(): void;
}

export const level = (c: Ctx): Level => workingLevel(c.save.evidence, c.save.placed);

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
