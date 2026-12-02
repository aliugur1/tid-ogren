import { describe, expect, it } from "vitest";
import type { Sign } from "./content";
import { buildLesson, makeExercise } from "./exercises";

const mk = (id: string, tr: string): Sign => ({
  id, tr, video: null, poster: "/p.svg", category: "c", verified: false,
});
const pool = [mk("a", "anne"), mk("b", "baba"), mk("c", "dede"), mk("d", "nine"), mk("e", "abla")];

// mulberry32: small deterministic PRNG for repeatable tests
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

describe("makeExercise video-to-text", () => {
  const ex = makeExercise(pool[0], pool, "video-to-text", seeded(1));
  it("uses Turkish words as options and answer", () => {
    if (ex.type !== "video-to-text") throw new Error("wrong type");
    expect(ex.signId).toBe("a");
    expect(ex.answer).toBe("anne");
    expect(ex.options).toHaveLength(4);
    expect(ex.options).toContain("anne");
    expect(new Set(ex.options).size).toBe(4);
    for (const o of ex.options) expect(pool.map((s) => s.tr)).toContain(o);
  });
});

describe("makeExercise text-to-video", () => {
  it("uses sign ids as options and answer", () => {
    const ex = makeExercise(pool[1], pool, "text-to-video", seeded(2));
    if (ex.type !== "text-to-video") throw new Error("wrong type");
    expect(ex.answer).toBe("b");
    expect(ex.options).toHaveLength(4);
    expect(ex.options).toContain("b");
    expect(new Set(ex.options).size).toBe(4);
    for (const o of ex.options) expect(pool.map((s) => s.id)).toContain(o);
  });
});

describe("makeExercise with a small pool", () => {
  it("returns as many options as the pool allows, no duplicates", () => {
    const small = [pool[0], pool[1]];
    const ex = makeExercise(small[0], small, "video-to-text", seeded(3));
    if (ex.type !== "video-to-text") throw new Error("wrong type");
    expect(ex.options.sort()).toEqual(["anne", "baba"]);
  });

  it("does not repeat a word shared by two signs (variants)", () => {
    const withVariant = [pool[0], mk("a2", "anne"), pool[1], pool[2], pool[3]];
    const ex = makeExercise(withVariant[0], withVariant, "video-to-text", seeded(4));
    if (ex.type !== "video-to-text") throw new Error("wrong type");
    expect(new Set(ex.options).size).toBe(ex.options.length);
    expect(ex.options.filter((o) => o === "anne")).toHaveLength(1);
  });
});

describe("makeExercise match", () => {
  const ex = makeExercise(pool[0], pool, "match", seeded(5));
  it("builds 3 pairs including the target, all unique", () => {
    if (ex.type !== "match") throw new Error("wrong type");
    expect(ex.pairs).toHaveLength(3);
    expect(ex.pairs.map((p) => p.signId)).toContain("a");
    expect(new Set(ex.pairs.map((p) => p.signId)).size).toBe(3);
    expect(new Set(ex.pairs.map((p) => p.word)).size).toBe(3);
    for (const p of ex.pairs) expect(pool.find((s) => s.id === p.signId)?.tr).toBe(p.word);
  });
});

describe("determinism", () => {
  it("same rnd seed gives the same exercise", () => {
    const a = makeExercise(pool[2], pool, "video-to-text", seeded(9));
    const b = makeExercise(pool[2], pool, "video-to-text", seeded(9));
    expect(a).toEqual(b);
  });
});

describe("buildLesson", () => {
  const lesson = pool.slice(0, 4);

  it("gives every sign a video-to-text and a text-to-video exercise, plus one match", () => {
    const ex = buildLesson(lesson, pool, seeded(11));
    expect(ex).toHaveLength(2 * lesson.length + 1);
    for (const s of lesson) {
      expect(ex.some((e) => e.type === "video-to-text" && e.signId === s.id)).toBe(true);
      expect(ex.some((e) => e.type === "text-to-video" && e.signId === s.id)).toBe(true);
    }
    expect(ex.filter((e) => e.type === "match")).toHaveLength(1);
  });

  it("builds the match from the lesson's own signs", () => {
    const m = buildLesson(lesson, pool, seeded(12)).find((e) => e.type === "match");
    if (m?.type !== "match") throw new Error("no match");
    for (const p of m.pairs) expect(lesson.map((s) => s.id)).toContain(p.signId);
  });

  it("skips the match when the lesson has fewer than 3 signs", () => {
    const ex = buildLesson(pool.slice(0, 2), pool, seeded(13));
    expect(ex).toHaveLength(4);
    expect(ex.some((e) => e.type === "match")).toBe(false);
  });

  it("is deterministic for a given seed", () => {
    expect(buildLesson(lesson, pool, seeded(14))).toEqual(buildLesson(lesson, pool, seeded(14)));
  });

  it("returns nothing for an empty lesson", () => {
    expect(buildLesson([], pool, seeded(15))).toEqual([]);
  });
});
