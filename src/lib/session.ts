import type { Exercise } from "./exercises";

export type Pair = { signId: string; word: string };
export type Choice = string | Pair[];
export type SignResult = { signId: string; firstTryCorrect: boolean; attempts: number };

type Item = { exercise: Exercise; round: number };
type Stat = { signId: string; attempts: number; misses: number };

export type Session = {
  queue: Item[];
  current: Exercise | null;
  round: number;
  done: boolean;
  correctCount: number;
  completedWithMisses: boolean;
  // set between answer() and next(), so the UI can show the feedback sheet
  feedback: { correct: boolean } | null;
  stats: Stat[];
};

// A missed exercise is retried in the next round; after this many rounds we stop retrying.
const MAX_ROUNDS = 3;

const view = (queue: Item[], prev: Pick<Session, "round">) => ({
  queue,
  current: queue[0]?.exercise ?? null,
  round: queue[0]?.round ?? prev.round,
  done: queue.length === 0,
});

export function createSession(exercises: Exercise[]): Session {
  const queue = exercises.map((exercise) => ({ exercise, round: 1 }));
  return {
    ...view(queue, { round: 1 }),
    correctCount: 0,
    completedWithMisses: false,
    feedback: null,
    stats: [],
  };
}

function judge(ex: Exercise, choice: Choice): { correct: boolean; signs: { signId: string; ok: boolean }[] } {
  if (ex.type === "match") {
    const given = Array.isArray(choice) ? choice : [];
    const signs = ex.pairs.map((p) => ({
      signId: p.signId,
      ok: given.find((g) => g.signId === p.signId)?.word === p.word,
    }));
    return { correct: signs.every((x) => x.ok), signs };
  }
  const ok = choice === ex.answer;
  return { correct: ok, signs: [{ signId: ex.signId, ok }] };
}

export function answer(s: Session, choice: Choice): Session {
  if (s.done || s.feedback) return s;
  const { correct, signs } = judge(s.queue[0].exercise, choice);
  const stats = [...s.stats];
  for (const { signId, ok } of signs) {
    const i = stats.findIndex((x) => x.signId === signId);
    const prev = i >= 0 ? stats[i] : { signId, attempts: 0, misses: 0 };
    const updated = { signId, attempts: prev.attempts + 1, misses: prev.misses + (ok ? 0 : 1) };
    if (i >= 0) stats[i] = updated;
    else stats.push(updated);
  }
  return { ...s, feedback: { correct }, correctCount: s.correctCount + (correct ? 1 : 0), stats };
}

export function next(s: Session): Session {
  if (!s.feedback) return s;
  const [head, ...rest] = s.queue;
  let completedWithMisses = s.completedWithMisses;
  const queue = [...rest];
  if (!s.feedback.correct) {
    if (head.round < MAX_ROUNDS) queue.push({ exercise: head.exercise, round: head.round + 1 });
    else completedWithMisses = true;
  }
  return { ...s, ...view(queue, s), completedWithMisses, feedback: null };
}

// firstTryCorrect means "never missed this sign in this session" (any miss counts as Again for FSRS).
export const results = (s: Session): SignResult[] =>
  s.stats.map((x) => ({ signId: x.signId, firstTryCorrect: x.misses === 0, attempts: x.attempts }));
