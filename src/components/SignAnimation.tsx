"use client";

import { ArrowCounterClockwise, Gauge, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { samplePose, type PoseClip } from "@/lib/pose";
import { Button } from "./Button";

const SLOW_RATE = 0.5;
// MediaPipe landmark indexes of the five fingers (thumb first); the palm outline is built in draw().
const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
const INK = "#1f2a44"; // fixed, not var(--ink): the outline must stay dark in dark mode too
const SKIN = "#ffc999";
const HIGHLIGHT = "#ffe3c9";
const CREASE = "#d9955f";
const NAIL = "#ffe9d6";

// Plays a hand pose clip as our own mascot-styled hand skeleton. Key it by clip url.
export function SignAnimation({ src, verified = false, compact = false }: { src: string; verified?: boolean; compact?: boolean }) {
  const [clip, setClip] = useState<PoseClip | null>(null);
  const [failed, setFailed] = useState(false);
  const [slow, setSlow] = useState(false);
  const slowRef = useRef(false);
  const startRef = useRef(0);
  const shapes = useRef<Record<string, SVGElement | null>>({});
  const pts = (p: [number, number][], ids: number[]) => ids.map((i) => `${p[i][0] * 100},${p[i][1] * 100}`).join(" ");

  useEffect(() => {
    let live = true;
    fetch(src)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((c: PoseClip) => {
        samplePose(c, 0); // validates the clip before we start drawing
        if (live) setClip(c);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [src]);

  useEffect(() => {
    if (!clip) return;
    // Reduced motion: start as a still pose; the replay button still plays it on request.
    let playing = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let virtual = 0; // clip time already played, so toggling speed does not jump
    let last = performance.now();
    startRef.current = 0;
    const draw = (now: number) => {
      if (startRef.current === 1) {
        virtual = 0;
        playing = true;
        startRef.current = 0;
      }
      virtual += playing ? (now - last) * (slowRef.current ? SLOW_RATE : 1) : 0;
      last = now;
      const p = samplePose(clip, virtual);
      const set = (key: string, attr: string, v: string) => shapes.current[key]?.setAttribute(attr, v);
      const W = [p[0][0] * 100, p[0][1] * 100], K = [p[9][0] * 100, p[9][1] * 100];
      const ax = W[0] - K[0], ay = W[1] - K[1], al = Math.hypot(ax, ay) || 1;
      const [ux, uy] = [ax / al, ay / al]; // from the knuckles down the arm
      const [nx, ny] = [-uy, ux];
      const q = (d: number, w: number) => `${W[0] + ux * d + nx * w},${W[1] + uy * d + ny * w}`;
      // broader palm base: two heel points either side of the wrist
      const palm = `${q(1, 7)} ${pts(p, [1, 5, 9, 13, 17])} ${q(1, -7)}`;
      set("sleeve", "d", `M${q(4, 9.5)} L${q(4, -9.5)} L${q(30, -14)} L${q(30, 14)} Z`);
      set("band", "d", `M${q(4, 9.5)} L${q(4, -9.5)} L${q(10, -10.4)} L${q(10, 10.4)} Z`);
      for (const layer of ["out", "fill"]) set(`palm-${layer}`, "points", palm);
      const at = (i: number) => [p[i][0] * 100, p[i][1] * 100];
      const mid = (a: number[], b: number[], t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const [c0, c1, c2] = [mid(at(5), at(9), 0.2), mid(at(1), at(9)), mid(at(0), at(1), 0.55)];
      set("crease", "d", `M${c0[0]},${c0[1]} Q${c1[0]},${c1[1]} ${c2[0]},${c2[1]}`);
      FINGERS.forEach((f, i) => {
        // creases across the finger at its two inner joints; they fade out when the finger folds up
        [1, 2].forEach((j) => {
          const [ax, ay] = at(f[j - 1]), [bx, by] = at(f[j + 1]), [x, y] = at(f[j]);
          const len = Math.hypot(bx - ax, by - ay) || 1;
          const nx = (-(by - ay) / len) * 1.8, ny = ((bx - ax) / len) * 1.8;
          const k = `j${i}-${j}`;
          set(k, "x1", String(x - nx)); set(k, "y1", String(y - ny));
          set(k, "x2", String(x + nx)); set(k, "y2", String(y + ny));
          set(k, "opacity", String(Math.min(1, Math.max(0, (len - 5) / 5)) * 0.8));
        });
        for (const layer of ["out", "fill"]) set(`f${i}-${layer}`, "points", pts(p, f));
        set(`f${i}-hi`, "points", pts(p, f).split(" ").map((q) => { const [x, y] = q.split(","); return `${+x - 0.9},${y}`; }).join(" "));
        set(`nail${i}`, "cx", String(p[f[3]][0] * 100));
        set(`nail${i}`, "cy", String(p[f[3]][1] * 100));
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [clip]);

  return (
    <div className="sign-video">
      <div className="sign-video-frame">
        {failed ? (
          <div role="alert" className="sign-video-error">
            <WarningCircle size={32} weight="fill" aria-hidden />
            Animasyon yüklenemedi
          </div>
        ) : (
          <svg viewBox="0 0 100 100" role="img" aria-label="İşaret animasyonu" data-testid="hand-svg" data-ready={clip ? "true" : "false"}>
            <ellipse cx="50" cy="97" rx="26" ry="3" fill={INK} opacity="0.12" />
            <circle cx="50" cy="50" r="42" fill="var(--primary)" opacity="0.09" />
            {/* sleeve follows the wrist and turns with the hand */}
            <path ref={(el) => void (shapes.current.sleeve = el)} fill="var(--primary)" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
            <path ref={(el) => void (shapes.current.band = el)} fill="#fff" opacity="0.35" />
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {/* outline layer first so neighbouring parts merge into one silhouette */}
              <polygon ref={(el) => void (shapes.current["palm-out"] = el)} fill={INK} stroke={INK} strokeWidth="8.4" />
              {FINGERS.map((_, i) => (
                <polyline key={i} ref={(el) => void (shapes.current[`f${i}-out`] = el)} stroke={INK} strokeWidth="7.4" />
              ))}
              <polygon ref={(el) => void (shapes.current["palm-fill"] = el)} fill={SKIN} stroke={SKIN} strokeWidth="6.6" />
              {FINGERS.map((_, i) => (
                <polyline key={i} ref={(el) => void (shapes.current[`f${i}-fill`] = el)} stroke={SKIN} strokeWidth="5" />
              ))}
              {FINGERS.map((_, i) => (
                <polyline key={i} ref={(el) => void (shapes.current[`f${i}-hi`] = el)} stroke={HIGHLIGHT} strokeWidth="1.3" opacity="0.8" />
              ))}
            </g>
            <path ref={(el) => void (shapes.current.crease = el)} fill="none" stroke={CREASE} strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
            {FINGERS.flatMap((_, i) => [1, 2].map((j) => (
              <line key={`${i}-${j}`} ref={(el) => void (shapes.current[`j${i}-${j}`] = el)} stroke={CREASE} strokeWidth="0.8" strokeLinecap="round" />
            )))}
            {FINGERS.map((_, i) => (
              <circle key={i} ref={(el) => void (shapes.current[`nail${i}`] = el)} r="1.9" fill={NAIL} stroke={CREASE} strokeWidth="0.5" />
            ))}
          </svg>
        )}
      </div>
      {!compact && !verified && <p className="text-sm text-muted">ÖRNEK: yapay hareket, gerçek bir işaret değil.</p>}
      {!compact && (
      <div className="flex gap-3">
        <Button variant="secondary" onClick={() => (startRef.current = 1)} disabled={!clip}>
          <ArrowCounterClockwise size={20} weight="bold" aria-hidden />
          Tekrar oynat
        </Button>
        <Button
          variant="secondary"
          aria-pressed={slow}
          disabled={!clip}
          onClick={() => {
            slowRef.current = !slow;
            setSlow(!slow);
          }}
        >
          <Gauge size={20} weight="bold" aria-hidden />
          Yavaş (0.5x)
        </Button>
      </div>
      )}
    </div>
  );
}
