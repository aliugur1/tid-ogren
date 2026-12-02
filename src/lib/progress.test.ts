import { describe, expect, it } from "vitest";
import {
  browserStorage, currentStreak, emptyProgress, istanbulDay, load, recordLesson, save,
  type Progress, type Store,
} from "./progress";
import type { SignResult } from "./session";

const res = (signId: string, ok = true): SignResult => ({ signId, firstTryCorrect: ok, attempts: 1 });
const at = (iso: string) => new Date(iso);

const memory = (): Store & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
};

describe("istanbulDay", () => {
  it("uses Europe/Istanbul (UTC+3), not UTC", () => {
    expect(istanbulDay(at("2026-12-02T21:30:00Z"))).toBe("2026-12-03");
    expect(istanbulDay(at("2026-12-02T20:59:59Z"))).toBe("2026-12-02");
  });
});

describe("recordLesson", () => {
  const first = recordLesson(emptyProgress(), "l1", [res("a")], at("2026-12-02T10:00:00Z"));

  it("starts the streak at 1 and records lesson and cards", () => {
    expect(first.streak).toBe(1);
    expect(first.lastDay).toBe("2026-12-02");
    expect(first.completedLessons).toEqual(["l1"]);
    expect(Object.keys(first.cards)).toEqual(["a"]);
  });

  it("a second lesson the same day keeps the streak; replaying a lesson is not duplicated", () => {
    const p = recordLesson(first, "l2", [res("b")], at("2026-12-02T18:00:00Z"));
    expect(p.streak).toBe(1);
    expect(recordLesson(p, "l1", [res("a")], at("2026-12-02T19:00:00Z")).completedLessons).toEqual(["l1", "l2"]);
  });

  it("the next day makes it 2", () => {
    expect(recordLesson(first, "l2", [res("b")], at("2026-12-03T10:00:00Z")).streak).toBe(2);
  });

  it("counts the Istanbul midnight boundary: 23:59 then 00:01 are consecutive days", () => {
    const late = recordLesson(emptyProgress(), "l1", [res("a")], at("2026-12-02T20:59:00Z"));
    const early = recordLesson(late, "l2", [res("b")], at("2026-12-02T21:01:00Z"));
    expect(late.lastDay).toBe("2026-12-02");
    expect(early.lastDay).toBe("2026-12-03");
    expect(early.streak).toBe(2);
  });

  it("skipping a day resets the streak to 1", () => {
    expect(recordLesson(first, "l2", [res("b")], at("2026-12-04T10:00:00Z")).streak).toBe(1);
  });

  it("a clock that goes backwards does not change the streak or lastDay", () => {
    const p = recordLesson(first, "l2", [res("b")], at("2026-12-01T10:00:00Z"));
    expect(p.streak).toBe(1);
    expect(p.lastDay).toBe("2026-12-02");
  });

  it("does not mutate the previous progress", () => {
    const snapshot = JSON.stringify(first);
    recordLesson(first, "l2", [res("b")], at("2026-12-03T10:00:00Z"));
    expect(JSON.stringify(first)).toBe(snapshot);
  });
});

describe("currentStreak", () => {
  const p: Progress = { ...emptyProgress(), streak: 5, lastDay: "2026-12-02" };
  it("shows the streak if the last lesson was today or yesterday", () => {
    expect(currentStreak(p, at("2026-12-02T10:00:00Z"))).toBe(5);
    expect(currentStreak(p, at("2026-12-03T10:00:00Z"))).toBe(5);
  });
  it("shows 0 once a full day has been missed, or with no history", () => {
    expect(currentStreak(p, at("2026-12-04T10:00:00Z"))).toBe(0);
    expect(currentStreak(emptyProgress(), at("2026-12-04T10:00:00Z"))).toBe(0);
  });
});

describe("load / save", () => {
  it("round-trips progress and restores card dates as Date", () => {
    const store = memory();
    const p = recordLesson(emptyProgress(), "l1", [res("a"), res("b", false)], at("2026-12-02T10:00:00Z"));
    save(store, p);
    const back = load(store);
    expect(back).toEqual(p);
    expect(back.cards.a.due).toBeInstanceOf(Date);
  });

  it("falls back to empty progress on corrupt JSON or the wrong shape", () => {
    const store = memory();
    store.setItem("tid-ogren:progress", "{not json");
    expect(load(store)).toEqual(emptyProgress());
    store.setItem("tid-ogren:progress", JSON.stringify({ streak: "many" }));
    expect(load(store)).toEqual(emptyProgress());
  });

  it("is safe without storage (server render)", () => {
    expect(load(undefined)).toEqual(emptyProgress());
    expect(() => save(undefined, emptyProgress())).not.toThrow();
    expect(browserStorage()).toBeUndefined();
  });

  it("survives a storage that throws on read or write (quota, privacy mode)", () => {
    const broken: Store = {
      getItem: () => { throw new Error("denied"); },
      setItem: () => { throw new Error("quota"); },
    };
    expect(load(broken)).toEqual(emptyProgress());
    expect(() => save(broken, emptyProgress())).not.toThrow();
  });
});
