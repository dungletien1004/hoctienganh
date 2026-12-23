import { QUESTIONS } from '../src/content/journal';
import { WORDS } from '../src/content/words';

/** sentences known to be right: the diary's own answers and every example on the island */
export const JOURNAL_SAMPLES = [...QUESTIONS.map((q) => q.sample), ...WORDS.map((w) => w.ex)];
