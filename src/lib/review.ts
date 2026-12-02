import { createEmptyCard, fsrs, Rating, type Card } from "ts-fsrs";
import type { SignResult } from "./session";

export type { Card };

// Minute-level (re)learning steps make no sense for a lesson app: a sign is either due on a later day or not.
// Fuzz off keeps schedules deterministic.
const scheduler = fsrs({ enable_short_term: false, enable_fuzz: false });

// A sign missed even once in the lesson is graded Again; otherwise Good.
export const grade = (card: Card, r: SignResult, now: Date): Card =>
  scheduler.next(card, now, r.firstTryCorrect ? Rating.Good : Rating.Again).card;

export function applyLessonResults(cards: Record<string, Card>, results: SignResult[], now: Date): Record<string, Card> {
  const out = { ...cards };
  for (const r of results) out[r.signId] = grade(out[r.signId] ?? createEmptyCard(now), r, now);
  return out;
}

// `due` may be an ISO string when the cards come back from localStorage.
export const dueSignIds = (cards: Record<string, Card>, now: Date): string[] =>
  Object.entries(cards)
    .filter(([, c]) => new Date(c.due) <= now)
    .map(([id]) => id);
