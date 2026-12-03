"use client";

import { ArrowCounterClockwise, Gauge, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { samplePose, type PoseClip } from "@/lib/pose";
import { Button } from "./Button";

const SLOW_RATE = 0.5;
// MediaPipe landmark indexes: the palm outline and the five fingers (thumb first).
const PALM = [0, 1, 5, 9, 13, 17];
const FINGERS = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]];
const INK = "#1f2a44"; // fixed, not var(--ink): the outline must stay dark in dark mode too
const SKIN = "#ffc999";
const HIGHLIGHT = "#ffe3c9";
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
      set("cuff", "x", String(p[0][0] * 100 - 17));
      set("cuff", "y", String(p[0][1] * 100 + 3));
      for (const layer of ["out", "fill"]) set(`palm-${layer}`, "points", pts(p, PALM));
      FINGERS.forEach((f, i) => {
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
            {/* sleeve cuff */}
            <rect ref={(el) => void (shapes.current.cuff = el)} x="33" y="88" width="34" height="16" rx="5" fill="var(--primary)" stroke={INK} strokeWidth="1.6" />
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
            {FINGERS.map((_, i) => (
              <circle key={i} ref={(el) => void (shapes.current[`nail${i}`] = el)} r="1.7" fill={NAIL} />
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
