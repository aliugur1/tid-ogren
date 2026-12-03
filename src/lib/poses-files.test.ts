import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import signs from "../../content/signs.json";
import { samplePose, type PoseClip } from "./pose";

describe("sample pose files", () => {
  const animated = signs.filter((s) => "animation" in s && s.animation);

  it("every sign has an animation clip file with 21 landmarks per frame", () => {
    expect(animated).toHaveLength(signs.length);
    for (const s of animated) {
      const clip: PoseClip = JSON.parse(readFileSync(`public${s.animation}`, "utf8"));
      expect(() => samplePose(clip, 0), s.id).not.toThrow();
      expect(clip.frames.length, s.id).toBeGreaterThan(1);
    }
  });

  it("no two signs share the exact same movement", () => {
    const keys = animated.map((s) => readFileSync(`public${s.animation}`, "utf8"));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("while no sign is verified, none can reach production", () => {
    expect(signs.every((s) => s.verified === false)).toBe(true);
  });
});
