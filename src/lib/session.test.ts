import { describe, expect, it } from "vitest";
import type { Exercise } from "./exercises";
import { answer, createSession, next, results, type Session } from "./session";

const q = (signId: string, word: string): Exercise => ({
  type: "video-to-text", signId, options: [word, "x", "y", "z"], answer: word,
});
const A = q("a", "anne");
const B = q("b", "baba");
const match: Exercise = {
  type: "match",
  pairs: [{ signId: "a", word: "anne" }, { signId: "b", word: "baba" }, { signId: "c", word: "dede" }],
};

// answer + next in one step
const play = (s: Session, choice: Parameters<typeof answer>[1]) => next(answer(s, choice));

describe("session flow", () => {
  it("a correct answer removes the exercise; all correct ends the session", () => {
    let s = createSession([A, B]);
    expect(s.current).toEqual(A);
    s = play(s, "anne");
    expect(s.current).toEqual(B);
    s = play(s, "baba");
    expect(s.done).toBe(true);
    expect(s.current).toBeNull();
    expect(s.completedWithMisses).toBe(false);
    expect(s.correctCount).toBe(2);
  });

  it("a wrong answer sends the exercise to the end of the queue in the next round", () => {
    let s = createSession([A, B]);
    s = play(s, "nope");
    expect(s.current).toEqual(B);
    expect(s.round).toBe(1);
    s = play(s, "baba");
    expect(s.current).toEqual(A);
    expect(s.round).toBe(2);
    s = play(s, "anne");
    expect(s.done).toBe(true);
    expect(s.completedWithMisses).toBe(false);
  });

  it("gives up after 3 rounds and flags completedWithMisses (no infinite loop)", () => {
    let s = createSession([A]);
    for (let i = 0; i < 3; i++) {
      expect(s.done).toBe(false);
      s = play(s, "nope");
    }
    expect(s.done).toBe(true);
    expect(s.completedWithMisses).toBe(true);
    expect(s.correctCount).toBe(0);
  });

  it("an empty session is done", () => {
    expect(createSession([]).done).toBe(true);
  });

  it("ignores a second answer while feedback is pending and any answer after done", () => {
    const s1 = answer(createSession([A]), "anne");
    expect(answer(s1, "nope")).toBe(s1);
    const done = next(s1);
    expect(answer(done, "anne")).toBe(done);
    expect(next(done)).toBe(done);
  });

  it("does not mutate the previous state", () => {
    const s0 = createSession([A, B]);
    const snapshot = JSON.stringify(s0);
    next(answer(s0, "nope"));
    expect(JSON.stringify(s0)).toBe(snapshot);
  });

  it("exposes feedback after answering", () => {
    expect(answer(createSession([A]), "nope").feedback).toEqual({ correct: false });
    expect(answer(createSession([A]), "anne").feedback).toEqual({ correct: true });
  });
});

describe("results()", () => {
  it("a sign answered right first time: firstTryCorrect, 1 attempt", () => {
    const s = play(createSession([A]), "anne");
    expect(results(s)).toEqual([{ signId: "a", firstTryCorrect: true, attempts: 1 }]);
  });

  it("a sign missed once then known: not firstTryCorrect, 2 attempts", () => {
    let s = createSession([A, B]);
    s = play(s, "nope"); // A wrong
    s = play(s, "baba"); // B right
    s = play(s, "anne"); // A right on retry
    expect(results(s)).toEqual([
      { signId: "a", firstTryCorrect: false, attempts: 2 },
      { signId: "b", firstTryCorrect: true, attempts: 1 },
    ]);
  });

  it("a sign seen in two exercises counts every attempt and any miss", () => {
    const A2: Exercise = { type: "text-to-video", signId: "a", options: ["a", "b", "c", "d"], answer: "a" };
    let s = createSession([A, A2]);
    s = play(s, "anne"); // right
    s = play(s, "b"); // wrong
    s = play(s, "a"); // retry right
    expect(results(s)).toEqual([{ signId: "a", firstTryCorrect: false, attempts: 3 }]);
  });
});

describe("match exercises", () => {
  it("all pairs right: every sign firstTryCorrect, session done", () => {
    const s = play(createSession([match]), match.type === "match" ? match.pairs : []);
    expect(s.done).toBe(true);
    expect(results(s).map((r) => r.firstTryCorrect)).toEqual([true, true, true]);
  });

  it("a wrong pairing fails the exercise and the whole match is retried", () => {
    if (match.type !== "match") throw new Error("fixture");
    const swapped = [
      { signId: "a", word: "anne" },
      { signId: "b", word: "dede" },
      { signId: "c", word: "baba" },
    ];
    let s = answer(createSession([match]), swapped);
    expect(s.feedback).toEqual({ correct: false });
    s = next(s);
    expect(s.current).toEqual(match);
    s = play(s, match.pairs);
    expect(s.done).toBe(true);
  });

  it("only the wrongly paired signs get a miss; every pair counts an attempt per round", () => {
    if (match.type !== "match") throw new Error("fixture");
    const oneOff = [
      { signId: "a", word: "anne" },
      { signId: "b", word: "baba" },
      { signId: "c", word: "nine" },
    ];
    let s = play(createSession([match]), oneOff);
    s = play(s, match.pairs);
    expect(results(s)).toEqual([
      { signId: "a", firstTryCorrect: true, attempts: 2 },
      { signId: "b", firstTryCorrect: true, attempts: 2 },
      { signId: "c", firstTryCorrect: false, attempts: 2 },
    ]);
  });
});
