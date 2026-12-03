"use client";

import { ArrowCounterClockwise, Gauge, WarningCircle } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import type { Sign } from "@/lib/content";
import { Button } from "./Button";
import { SignAnimation } from "./SignAnimation";

const SLOW_RATE = 0.5;

// Give it a `key={sign.id}` so failure and speed state reset between signs.
// The alt/aria text never contains the sign's word: in an exercise that word is the answer.
// `compact` renders just the clip (no caption or controls) so it can sit inside a tappable tile.
export function SignVideo(props: { sign: Sign; onError?: () => void; compact?: boolean }) {
  const { sign, compact } = props;
  return sign.animation && !sign.video ? (
    <SignAnimation src={sign.animation} verified={sign.verified} compact={compact} />
  ) : (
    <VideoPlayer {...props} />
  );
}

function VideoPlayer({ sign, onError, compact = false }: { sign: Sign; onError?: () => void; compact?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [slow, setSlow] = useState(false);

  const fail = () => {
    setFailed(true);
    onError?.();
  };
  // The load error can fire before React hydrates and attaches onError; the element still remembers it.
  useEffect(() => {
    if (ref.current?.error) fail();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once after mount
  }, []);

  const rate = (isSlow: boolean) => (isSlow ? SLOW_RATE : 1);
  const toggleSlow = () => {
    const next = !slow;
    setSlow(next);
    if (ref.current) ref.current.playbackRate = rate(next);
  };
  const replay = () => {
    const v = ref.current;
    if (!v) return;
    v.currentTime = 0;
    void v.play();
  };

  return (
    <div className="sign-video">
      <div className="sign-video-frame">
        {failed ? (
          <div role="alert" className="sign-video-error">
            <WarningCircle size={32} weight="fill" aria-hidden />
            Video yüklenemedi
          </div>
        ) : sign.video ? (
          <video
            ref={ref}
            src={sign.video}
            poster={sign.poster}
            aria-label="İşaret videosu"
            autoPlay
            muted
            loop
            playsInline
            onLoadedMetadata={(e) => (e.currentTarget.playbackRate = rate(slow))}
            onError={fail}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- static sample poster, no optimisation needed
          <img src={sign.poster} alt="Örnek görsel, gerçek video henüz yok" />
        )}
      </div>
      {!compact && !sign.verified && <p className="text-sm text-muted">ÖRNEK: bu içerik bir uzman tarafından doğrulanmadı.</p>}
      {!compact && (
      <div className="flex gap-3">
        <Button variant="secondary" onClick={replay} disabled={failed || !sign.video}>
          <ArrowCounterClockwise size={20} weight="bold" aria-hidden />
          Tekrar oynat
        </Button>
        <Button variant="secondary" onClick={toggleSlow} aria-pressed={slow} disabled={failed || !sign.video}>
          <Gauge size={20} weight="bold" aria-hidden />
          Yavaş (0.5x)
        </Button>
      </div>
      )}
    </div>
  );
}
