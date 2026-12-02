// Hand pose clips: 21 MediaPipe hand landmarks per frame, drawn by our own mascot-styled hand.
export const HAND_LANDMARKS = 21;

export type Point = [number, number];
export type PoseClip = { loop: boolean; frames: { t: number; points: Point[] }[] };

const checkFrame = (points: unknown[]) => {
  if (points.length !== HAND_LANDMARKS) throw new Error(`A frame needs ${HAND_LANDMARKS} landmarks, got ${points.length}`);
};

// tMs is wall-clock time; speed < 1 plays slower.
export function samplePose(clip: PoseClip, tMs: number, speed = 1): Point[] {
  const { frames } = clip;
  if (frames.length === 0) throw new Error("Empty clip");
  frames.forEach((f) => checkFrame(f.points));

  const end = frames[frames.length - 1].t;
  let t = tMs * speed;
  if (end > 0) {
    const wrapped = ((t % end) + end) % end;
    // a whole number of loops lands on the last keyframe, not back on the first
    t = clip.loop ? (wrapped === 0 && t > 0 ? end : wrapped) : Math.min(t, end);
  } else t = 0;

  const i = frames.findIndex((f) => f.t >= t);
  if (i <= 0) return frames[Math.max(i, 0)].points;
  const a = frames[i - 1];
  const b = frames[i];
  const k = (t - a.t) / (b.t - a.t);
  return a.points.map(([x, y], n): Point => [x + (b.points[n][0] - x) * k, y + (b.points[n][1] - y) * k]);
}

// MediaPipe hand landmarker output (one hand per frame) -> clip. z is dropped: we only draw in 2D.
export function fromLandmarks(frames: { x: number; y: number; z?: number }[][], fps: number): PoseClip {
  if (frames.length === 0) throw new Error("No frames");
  if (!(fps > 0)) throw new Error("fps must be positive");
  return {
    loop: true,
    frames: frames.map((pts, i) => {
      checkFrame(pts);
      return { t: (i * 1000) / fps, points: pts.map((p): Point => [p.x, p.y]) };
    }),
  };
}
