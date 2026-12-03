import { describe, expect, it } from "vitest";
import { HAND_LANDMARKS, fromLandmarks, samplePose, type PoseClip } from "./pose";

const pts = (v: number): [number, number][] => Array.from({ length: HAND_LANDMARKS }, () => [v, v * 2]);
const clip = (loop = true): PoseClip => ({
  loop,
  frames: [
    { t: 0, points: pts(0) },
    { t: 1000, points: pts(1) },
  ],
});

describe("samplePose", () => {
  it("returns the keyframe exactly at its time", () => {
    expect(samplePose(clip(), 0)[0]).toEqual([0, 0]);
    expect(samplePose(clip(), 1000, 1)[0]).toEqual([1, 2]);
  });

  it("interpolates linearly between keyframes", () => {
    const p = samplePose(clip(), 250);
    expect(p[3][0]).toBeCloseTo(0.25);
    expect(p[3][1]).toBeCloseTo(0.5);
  });

  it("loops: time wraps around the clip duration", () => {
    expect(samplePose(clip(true), 1250)[0][0]).toBeCloseTo(0.25);
  });

  it("holds the last frame when the clip does not loop", () => {
    expect(samplePose(clip(false), 5000)[0]).toEqual([1, 2]);
  });

  it("a single frame is a still pose", () => {
    const still: PoseClip = { loop: true, frames: [{ t: 0, points: pts(0.5) }] };
    expect(samplePose(still, 777)[0]).toEqual([0.5, 1]);
  });

  it("rejects an empty clip or frames with the wrong landmark count", () => {
    expect(() => samplePose({ loop: true, frames: [] }, 0)).toThrow(/empty/i);
    expect(() => samplePose({ loop: true, frames: [{ t: 0, points: [[0, 0]] }] }, 0)).toThrow(/21/);
  });

  it("slow playback stretches time: speed 0.5 at 500ms equals speed 1 at 250ms", () => {
    expect(samplePose(clip(), 500, 0.5)[0][0]).toBeCloseTo(samplePose(clip(), 250, 1)[0][0]);
  });
});

describe("fromLandmarks (MediaPipe hand landmarker output)", () => {
  const frame = (v: number) => Array.from({ length: HAND_LANDMARKS }, () => ({ x: v, y: v, z: 0 }));

  it("turns frames into a clip with timestamps from the fps", () => {
    const c = fromLandmarks([frame(0), frame(1), frame(2)], 10);
    expect(c.frames.map((f) => f.t)).toEqual([0, 100, 200]);
    expect(c.frames[2].points[0]).toEqual([2, 2]);
  });

  it("drops z (2D drawing only)", () => {
    expect(fromLandmarks([frame(0)], 30).frames[0].points[0]).toHaveLength(2);
  });

  it("rejects bad input", () => {
    expect(() => fromLandmarks([], 30)).toThrow(/no frames/i);
    expect(() => fromLandmarks([frame(0)], 0)).toThrow(/fps/i);
    expect(() => fromLandmarks([[{ x: 0, y: 0, z: 0 }]], 30)).toThrow(/21/);
  });
});
