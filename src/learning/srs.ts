import { createEmptyCard, fsrs, Rating, State, type Card } from 'ts-fsrs';

const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: false });

export type Cards = Record<string, Card>;

/** Record one retrieval attempt. A hinted success is scheduled sooner than a clean one. */
export function review(cards: Cards, id: string, ok: boolean, hinted = false, now = new Date()): Card {
  const card = cards[id] ?? createEmptyCard(now);
  const grade = !ok ? Rating.Again : hinted ? Rating.Hard : Rating.Good;
  cards[id] = scheduler.next(card, now, grade).card;
  return cards[id];
}

export function dueIds(cards: Cards, now = new Date()): string[] {
  return Object.keys(cards)
    .filter((id) => cards[id].due.getTime() <= now.getTime())
    .sort((a, b) => cards[a].due.getTime() - cards[b].due.getTime());
}

/** 0 = never seen, 1 = learning, 2 = familiar, 3 = strong, 4 = mastered. */
export function stage(cards: Cards, id: string): 0 | 1 | 2 | 3 | 4 {
  const c = cards[id];
  if (!c) return 0;
  if (c.state !== State.Review) return 1;
  if (c.stability < 7) return 2;
  if (c.stability < 30) return 3;
  return 4;
}
