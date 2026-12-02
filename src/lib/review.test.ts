import { createEmptyCard } from "ts-fsrs";
import { describe, expect, it } from "vitest";
import { applyLessonResults, dueSignIds, grade } from "./review";
import type { SignResult } from "./session";

const now = new Date("2026-12-02T12:00:00Z");
const good = (signId: string): SignResult => ({ signId, firstTryCorrect: true, attempts: 1 });
const missed = (signId: string): SignResult => ({ signId, firstTryCorrect: false, attempts: 2 });
const DAY = 24 * 60 * 60 * 1000;

describe("grade", () => {
  it("schedules a known sign later than a missed one", () => {
    const fresh = createEmptyCard(now);
    const ok = grade(fresh, good("a"), now);
    const bad = grade(fresh, missed("a"), now);
    expect(ok.due.getTime()).toBeGreaterThan(bad.due.getTime());
    expect(ok.due.getTime()).toBeGreaterThanOrEqual(now.getTime() + DAY);
  });

  it("does not mutate the input card", () => {
    const fresh = createEmptyCard(now);
    const snapshot = JSON.stringify(fresh);
    grade(fresh, good("a"), now);
    expect(JSON.stringify(fresh)).toBe(snapshot);
  });

  it("accepts a card restored from JSON (due is a string)", () => {
    const restored = JSON.parse(JSON.stringify(grade(createEmptyCard(now), good("a"), now)));
    const again = grade(restored, good("a"), new Date(now.getTime() + 3 * DAY));
    expect(again.due.getTime()).toBeGreaterThan(now.getTime() + 3 * DAY);
  });
});

describe("applyLessonResults", () => {
  it("creates cards for new signs and grades each sign by its own result", () => {
    const out = applyLessonResults({}, [good("a"), missed("b")], now);
    expect(Object.keys(out).sort()).toEqual(["a", "b"]);
    expect(out.a.due.getTime()).toBeGreaterThan(out.b.due.getTime());
  });

  it("updates an existing card and leaves other cards alone", () => {
    const before = applyLessonResults({}, [good("a"), good("b")], now);
    const later = new Date(now.getTime() + 5 * DAY);
    const after = applyLessonResults(before, [missed("a")], later);
    expect(after.a.lapses).toBeGreaterThan(before.a.lapses);
    expect(after.b).toBe(before.b);
  });

  it("does not mutate the input record", () => {
    const before = applyLessonResults({}, [good("a")], now);
    const keys = Object.keys(before);
    applyLessonResults(before, [good("z")], now);
    expect(Object.keys(before)).toEqual(keys);
  });
});

describe("dueSignIds", () => {
  it("returns only signs whose due date has arrived", () => {
    const cards = applyLessonResults({}, [good("a"), missed("b")], now);
    const dueB = cards.b.due;
    expect(dueSignIds(cards, now)).toEqual([]);
    expect(dueSignIds(cards, dueB)).toEqual(["b"]);
    expect(dueSignIds(cards, new Date(cards.a.due.getTime() + 1))).toEqual(["a", "b"]);
  });

  it("works with due dates restored from JSON strings", () => {
    const cards = JSON.parse(JSON.stringify(applyLessonResults({}, [missed("b")], now)));
    expect(dueSignIds(cards, new Date(now.getTime() + 10 * DAY))).toEqual(["b"]);
  });
});
