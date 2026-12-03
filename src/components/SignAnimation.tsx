"use client";

import { ArrowCounterClockwise, Gauge, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { HAND_LANDMARKS, samplePose, type PoseClip } from "@/lib/pose";
import { Button } from "./Button";

const SLOW_RATE = 0.5;
// MediaPipe hand skeleton: pairs of landmark indexes to join.
const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

// Plays a hand pose clip as our own mascot-styled hand skeleton. Key it by clip url.
export function SignAnimation({ src, verified = false, compact = false }: { src: string; verified?: boolean; compact?: boolean }) {
  const [clip, setClip] = useState<PoseClip | null>(null);
  const [failed, setFailed] = useState(false);
  const [slow, setSlow] = useState(false);
  const slowRef = useRef(false);
  const startRef = useRef(0);
  const bones = useRef<(SVGLineElement | null)[]>([]);
  const joints = useRef<(SVGCircleElement | null)[]>([]);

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
      BONES.forEach(([a, b], i) => {
        const l = bones.current[i];
        if (!l) return;
        l.setAttribute("x1", String(p[a][0] * 100));
        l.setAttribute("y1", String(p[a][1] * 100));
        l.setAttribute("x2", String(p[b][0] * 100));
        l.setAttribute("y2", String(p[b][1] * 100));
      });
      p.forEach(([x, y], i) => {
        joints.current[i]?.setAttribute("cx", String(x * 100));
        joints.current[i]?.setAttribute("cy", String(y * 100));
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
            {BONES.map((_, i) => (
              <line key={i} ref={(el) => void (bones.current[i] = el)} stroke="var(--primary)" strokeWidth="3.2" strokeLinecap="round" />
            ))}
            {Array.from({ length: HAND_LANDMARKS }, (_, i) => (
              <circle key={i} ref={(el) => void (joints.current[i] = el)} r={i === 0 ? 3.6 : 2.2} fill="var(--ink)" />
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
