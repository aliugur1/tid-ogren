import { State } from "ts-fsrs";
import { z } from "zod";
import { applyLessonResults } from "./review";
import type { SignResult } from "./session";

export type Store = Pick<Storage, "getItem" | "setItem">;

// Dates come back from JSON as strings, so cards are re-validated and `due` / `last_review` revived as Date.
const CardSchema = z.object({
  due: z.coerce.date(),
  stability: z.number(),
  difficulty: z.number(),
  elapsed_days: z.number().optional(), // deprecated in ts-fsrs 6, no longer written
  scheduled_days: z.number(),
  learning_steps: z.number(),
  reps: z.number(),
  lapses: z.number(),
  state: z.enum(State),
  last_review: z.coerce.date().optional(),
});

const ProgressSchema = z.object({
  completedLessons: z.array(z.string()),
  streak: z.number().int().min(0),
  lastDay: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  cards: z.record(z.string(), CardSchema),
});

export type Progress = z.infer<typeof ProgressSchema>;

export const PROGRESS_KEY = "tid-ogren:progress";
const DAY_MS = 24 * 60 * 60 * 1000;

export const emptyProgress = (): Progress => ({ completedLessons: [], streak: 0, lastDay: null, cards: {} });

const istanbul = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" });
export const istanbulDay = (d: Date): string => istanbul.format(d); // YYYY-MM-DD

const prevDay = (day: string): string => new Date(Date.parse(`${day}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10);

export function recordLesson(p: Progress, lessonId: string, results: SignResult[], now: Date): Progress {
  const day = istanbulDay(now);
  let { streak, lastDay } = p;
  // day <= lastDay: same day, or the clock went backwards; neither changes the streak.
  if (lastDay === null || day > lastDay) {
    streak = lastDay === prevDay(day) ? streak + 1 : 1;
    lastDay = day;
  }
  return {
    completedLessons: p.completedLessons.includes(lessonId) ? p.completedLessons : [...p.completedLessons, lessonId],
    streak,
    lastDay,
    cards: applyLessonResults(p.cards, results, now),
  };
}

// The stored streak only resets on the next lesson; for display, a missed day already counts as 0.
export function currentStreak(p: Progress, now: Date): number {
  if (p.lastDay === null) return 0;
  return p.lastDay >= prevDay(istanbulDay(now)) ? p.streak : 0;
}

// localStorage can be missing (server render) or throw on access (privacy mode).
export function browserStorage(): Store | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}

export function parseProgress(raw: string | null | undefined): Progress {
  try {
    if (!raw) return emptyProgress();
    const parsed = ProgressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function load(store: Store | undefined): Progress {
  try {
    return parseProgress(store?.getItem(PROGRESS_KEY));
  } catch {
    return emptyProgress();
  }
}

export function save(store: Store | undefined, p: Progress): void {
  try {
    store?.setItem(PROGRESS_KEY, JSON.stringify(p));
  } catch {
    // quota or privacy mode: progress stays in memory for this visit
  }
}
