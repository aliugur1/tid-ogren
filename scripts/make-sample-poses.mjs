// Writes SYNTHETIC hand clips to public/poses/. They are NOT real TİD signs: every sign gets its own
// (handshape, movement) pair so the animation pipeline can be seen, and the UI labels each one "ÖRNEK".
// Real clips come from MediaPipe landmarks of a recorded instructor (see docs/animation-notes.md).
import { readFileSync, writeFileSync } from "node:fs";

const rad = (d) => (d * Math.PI) / 180;
const r3 = (n) => +n.toFixed(3);

// finger: knuckle (MCP) position, splay angle from straight up, segment lengths
const FINGERS = [
  { id: "index", mcp: [0.43, 0.58], splay: -6, seg: [0.14, 0.09, 0.07] },
  { id: "middle", mcp: [0.5, 0.56], splay: 0, seg: [0.16, 0.1, 0.08] },
  { id: "ring", mcp: [0.57, 0.58], splay: 6, seg: [0.14, 0.09, 0.07] },
  { id: "pinky", mcp: [0.63, 0.62], splay: 14, seg: [0.11, 0.07, 0.06] },
];
const THUMB = { cmc: [0.43, 0.77], mcp: [0.36, 0.7], splay: -48, seg: [0.09, 0.08] };
const WRIST = [0.5, 0.84];

// curl 0 = straight, 1 = fully folded into the palm. Order: thumb, index, middle, ring, pinky.
const SHAPES = {
  open: [0, 0, 0, 0, 0],
  fist: [0.9, 1, 1, 1, 1],
  point: [0.8, 0, 1, 1, 1],
  peace: [0.8, 0, 0, 1, 1],
  three: [0.8, 0, 0, 0, 1],
  four: [1, 0, 0, 0, 0],
  thumbsUp: [0, 1, 1, 1, 1],
  love: [0, 0, 1, 1, 0],
  horns: [0.8, 0, 1, 1, 0],
  pinky: [0.8, 1, 1, 1, 0],
  claw: [0.4, 0.5, 0.5, 0.5, 0.5],
  ok: [0.6, 0.65, 0, 0, 0],
  hook: [0.7, 0.55, 1, 1, 1],
  halfFlat: [0.3, 0.3, 0.3, 0.3, 0.3],
};
const SHAPE_NAMES = Object.keys(SHAPES);

// movement as a function of t in [0,1) -> offset, rotation about the wrist, scale; every one loops cleanly
const S = (t, k = 1) => Math.sin(2 * Math.PI * t * k);
const MOVES = {
  wave: (t) => ({ rot: 0.35 * S(t) }),
  circle: (t) => ({ dx: 0.06 * Math.cos(2 * Math.PI * t), dy: 0.06 * S(t) }),
  tap: (t) => ({ dy: 0.07 * Math.abs(S(t, 1)) }),
  push: (t) => ({ scale: 1 + 0.16 * S(t) }),
  shake: (t) => ({ dx: 0.07 * S(t, 2) }),
  rise: (t) => ({ dy: -0.09 * S(t) }),
  twist: (t) => ({ rot: 0.5 * S(t), dx: 0.03 * S(t) }),
  hold: (t) => ({ dy: 0.012 * S(t) }),
};
const MOVE_NAMES = Object.keys(MOVES);

const chain = (start, dirAngle, segs, curl) => {
  const pts = [];
  let [x, y] = start;
  let cum = 0;
  const bend = [80, 100, 60];
  segs.forEach((len, i) => {
    cum += rad(bend[i] * curl);
    const eff = len * Math.max(Math.cos(cum), -0.15); // a folded finger shortens in the front view
    x += Math.sin(rad(dirAngle)) * eff;
    y -= Math.cos(rad(dirAngle)) * eff;
    pts.push([x, y]);
  });
  return pts;
};

// the 21 MediaPipe hand landmarks for one handshape
function landmarks(curls) {
  const [tc, ...fc] = curls;
  const thumb = chain(THUMB.mcp, THUMB.splay + 50 * tc, THUMB.seg, tc); // landmarks 3 (IP) and 4 (tip)
  const p = [WRIST, THUMB.cmc, THUMB.mcp, ...thumb];
  FINGERS.forEach((f, i) => p.push(f.mcp, ...chain(f.mcp, f.splay, f.seg, fc[i])));
  return p;
}

const ease = (x) => x * x * (3 - 2 * x); // smoothstep
const lerp = (a, b, w) => a + (b - a) * w;

// Handshape A -> B -> A over one loop. Each finger starts a little later than the one before,
// so the hand ripples open/closed instead of switching all at once.
function clip(shapeA, shapeB, move, ms = 1800, frames = 54) {
  const [wx, wy] = WRIST;
  const A = SHAPES[shapeA], B = SHAPES[shapeB];
  return {
    loop: true,
    frames: Array.from({ length: frames + 1 }, (_, i) => {
      const t = i / frames;
      const curls = A.map((a, f) => {
        const lagged = (t - f * 0.035 + 1) % 1; // thumb leads, pinky trails
        const w = ease(Math.min(1, Math.max(0, ((0.5 - 0.5 * Math.cos(2 * Math.PI * lagged)) - 0.18) / 0.64))); // plateaus at both ends
        return lerp(a, B[f], w);
      });
      const base = landmarks(curls);
      const m = MOVES[move](t % 1);
      const { dx = 0, dy = 0, rot = 0 } = m;
      const scale = (m.scale ?? 1) * (1 + 0.008 * S(t)); // breathing
      const c = Math.cos(rot), s = Math.sin(rot);
      return {
        t: Math.round(t * ms),
        points: base.map(([x, y]) => {
          const ox = (x - wx) * scale, oy = (y - wy) * scale;
          return [r3(wx + ox * c - oy * s + dx), r3(wy + ox * s + oy * c + dy)];
        }),
      };
    }),
  };
}

const check = (c) => c.frames.forEach((f) => { if (f.points.length !== 21) throw new Error("need 21 landmarks"); });

writeFileSync("public/poses/sample-wave.json", JSON.stringify(clip("open", "halfFlat", "wave", 1500, 45)));

const signs = JSON.parse(readFileSync("content/signs.json", "utf8"));
const used = new Set();
signs.forEach((sign, i) => {
  const shape = SHAPE_NAMES[i % SHAPE_NAMES.length];
  const move = MOVE_NAMES[(Math.floor(i / SHAPE_NAMES.length) + (i % SHAPE_NAMES.length) % 5) % MOVE_NAMES.length];
  const key = `${shape}/${move}`;
  if (used.has(key)) throw new Error(`duplicate pair ${key}`);
  used.add(key);
  const shapeB = SHAPE_NAMES[(i * 3 + 5) % SHAPE_NAMES.length];
  const c = clip(shape, shapeB === shape ? "open" : shapeB, move);
  check(c);
  writeFileSync(`public/poses/${sign.id}.json`, JSON.stringify(c));
  sign.animation = `/poses/${sign.id}.json`;
});
writeFileSync("content/signs.json", JSON.stringify(signs, null, 2) + "\n");
console.log(`${signs.length} clips, ${used.size} distinct (shape, move) pairs`);
