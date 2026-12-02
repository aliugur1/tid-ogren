// Writes a SYNTHETIC open-hand wave (not a real sign) to public/poses/sample-wave.json.
// It only proves the animation pipeline; real clips come from MediaPipe landmarks of a recorded instructor.
import { writeFileSync } from "node:fs";

// open hand, wrist at the bottom, normalized 0..1 (MediaPipe landmark order)
const rest = [
  [0.5, 0.85],
  [0.42, 0.78], [0.36, 0.7], [0.32, 0.62], [0.29, 0.55], // thumb
  [0.43, 0.58], [0.42, 0.45], [0.41, 0.36], [0.4, 0.28], // index
  [0.5, 0.56], [0.5, 0.42], [0.5, 0.32], [0.5, 0.23], // middle
  [0.57, 0.58], [0.58, 0.45], [0.59, 0.36], [0.6, 0.29], // ring
  [0.63, 0.63], [0.66, 0.53], [0.68, 0.46], [0.7, 0.4], // pinky
];
const FRAMES = 24;
const frames = Array.from({ length: FRAMES + 1 }, (_, i) => {
  const a = Math.sin((i / FRAMES) * Math.PI * 2) * 0.35; // radians, swing around the wrist
  const [wx, wy] = rest[0];
  return {
    t: Math.round((i / FRAMES) * 1200),
    points: rest.map(([x, y]) => {
      const dx = x - wx, dy = y - wy;
      return [+(wx + dx * Math.cos(a) - dy * Math.sin(a)).toFixed(4), +(wy + dx * Math.sin(a) + dy * Math.cos(a)).toFixed(4)];
    }),
  };
});
writeFileSync("public/poses/sample-wave.json", JSON.stringify({ loop: true, frames }));
