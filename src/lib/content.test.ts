import { describe, expect, it } from "vitest";
import { SignSchema, loadContent, parseContent } from "./content";

describe("loadContent('dev')", () => {
  const { signs, units } = loadContent("dev");
  const lessons = units.flatMap((u) => u.lessons);
  const signIds = new Set(signs.map((s) => s.id));

  it("returns 5 units", () => expect(units).toHaveLength(5));

  it("every lesson sign exists in signs", () => {
    for (const l of lessons) for (const id of l.signIds) expect(signIds.has(id)).toBe(true);
  });

  it("every lesson has 4-6 signs", () => {
    for (const l of lessons) {
      expect(l.signIds.length).toBeGreaterThanOrEqual(4);
      expect(l.signIds.length).toBeLessThanOrEqual(6);
    }
  });

  it("sign and lesson ids are unique", () => {
    expect(signIds.size).toBe(signs.length);
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length);
  });
});

describe("SignSchema", () => {
  const ok = { id: "a", tr: "anne", video: null, poster: "/p.svg", category: "aile", verified: false };
  it("accepts a valid sign", () => expect(SignSchema.safeParse(ok).success).toBe(true));
  it("rejects an empty tr", () => expect(SignSchema.safeParse({ ...ok, tr: "" }).success).toBe(false));
});

describe("parseContent", () => {
  const mk = (id: string, verified: boolean, video: string | null) => ({
    id, tr: id, video, poster: "/p.svg", category: "c", verified,
  });
  const signs = [
    mk("a", true, "/v/a.mp4"), mk("b", true, "/v/b.mp4"), mk("c", true, "/v/c.mp4"),
    mk("d", true, "/v/d.mp4"), mk("e", false, "/v/e.mp4"), mk("f", true, null),
  ];
  const units = [
    { id: "u1", title: "U1", lessons: [
      { id: "l1", signIds: ["a", "b", "c", "d"] },
      { id: "l2", signIds: ["a", "b", "e", "f"] },
    ] },
    { id: "u2", title: "U2", lessons: [{ id: "l3", signIds: ["e", "f", "a", "b"] }] },
  ];

  it("prod drops unverified or video-less signs and lessons left with fewer than 4", () => {
    const r = parseContent(signs, units, "prod");
    expect(r.signs.map((s) => s.id)).toEqual(["a", "b", "c", "d"]);
    expect(r.units).toHaveLength(1);
    expect(r.units[0].lessons.map((l) => l.id)).toEqual(["l1"]);
  });

  it("prod also keeps a verified sign that has only an animation, never an unverified one", () => {
    const anim = (id: string, verified: boolean) => ({ ...mk(id, verified, null), animation: `/poses/${id}.json` });
    const r = parseContent([...signs, anim("g", true), anim("h", false)], units, "prod");
    expect(r.signs.map((s) => s.id)).toContain("g");
    expect(r.signs.map((s) => s.id)).not.toContain("h");
  });

  it("dev keeps everything", () => {
    const r = parseContent(signs, units, "dev");
    expect(r.signs).toHaveLength(6);
    expect(r.units).toHaveLength(2);
  });

  it("throws on a lesson that references an unknown sign", () => {
    const bad = [{ id: "u", title: "U", lessons: [{ id: "l", signIds: ["a", "b", "c", "zzz"] }] }];
    expect(() => parseContent(signs, bad, "dev")).toThrow(/zzz/);
  });
});
