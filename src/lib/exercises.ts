import type { Sign } from "./content";

export type Exercise =
  // options/answer are Turkish words (Sign.tr)
  | { type: "video-to-text"; signId: string; options: string[]; answer: string }
  // options/answer are sign ids; the UI shows each option as a video
  | { type: "text-to-video"; signId: string; options: string[]; answer: string }
  | { type: "match"; pairs: { signId: string; word: string }[] };

export type ExerciseType = Exercise["type"];

const OPTION_COUNT = 4;
const MATCH_PAIRS = 3;

function shuffle<T>(items: T[], rnd: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Distractors are other signs whose option value differs from the answer's and from each other
// (two variants of one word share a `tr` and must not both appear).
function pick(sign: Sign, pool: Sign[], count: number, value: (s: Sign) => string, rnd: () => number) {
  const seen = new Set([value(sign)]);
  const out = [sign];
  for (const s of shuffle(pool.filter((p) => p.id !== sign.id), rnd)) {
    if (out.length === count) break;
    if (seen.has(value(s))) continue;
    seen.add(value(s));
    out.push(s);
  }
  return out;
}

export function makeExercise(sign: Sign, pool: Sign[], type: ExerciseType, rnd: () => number): Exercise {
  if (type === "match") {
    const chosen = shuffle(pick(sign, pool, MATCH_PAIRS, (s) => s.tr, rnd), rnd);
    return { type, pairs: chosen.map((s) => ({ signId: s.id, word: s.tr })) };
  }
  const value = type === "video-to-text" ? (s: Sign) => s.tr : (s: Sign) => s.id;
  const options = shuffle(pick(sign, pool, OPTION_COUNT, value, rnd), rnd).map(value);
  return { type, signId: sign.id, options, answer: value(sign) };
}

const MIN_SIGNS_FOR_MATCH = 3;

// Recognise every sign, then pick its video from words, then one match built from the lesson's own signs.
// `pool` supplies distractors; `signs` are what the lesson teaches.
export function buildLesson(signs: Sign[], pool: Sign[], rnd: () => number): Exercise[] {
  if (signs.length === 0) return [];
  const forward = shuffle(signs, rnd).map((s) => makeExercise(s, pool, "video-to-text", rnd));
  const reverse = shuffle(signs, rnd).map((s) => makeExercise(s, pool, "text-to-video", rnd));
  const target = signs[Math.floor(rnd() * signs.length)];
  const match = signs.length >= MIN_SIGNS_FOR_MATCH ? [makeExercise(target, signs, "match", rnd)] : [];
  return [...forward, ...reverse, ...match];
}
