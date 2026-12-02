"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { FeedbackSheet } from "@/components/FeedbackSheet";
import { Mascot } from "@/components/Mascot";
import { ProgressBar } from "@/components/ProgressBar";
import { SignAnimation } from "@/components/SignAnimation";
import { SignVideo } from "@/components/SignVideo";
import type { Sign } from "@/lib/content";

const sign = (over: Partial<Sign>): Sign => ({
  id: "demo", tr: "anne", video: null, poster: "/posters/placeholder.svg", category: "aile", verified: false, ...over,
});

export function Showcase() {
  const [continues, setContinues] = useState(0);
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 p-5">
      <Mascot />
      <div className="flex gap-4">
        <Mascot size={64} mood="sad" />
        <Mascot size={64} mood="cheer" />
      </div>
      <ProgressBar value={0.4} label="Ders ilerlemesi" />
      <div className="flex flex-col gap-4">
        <Button data-testid="btn-primary">Devam</Button>
        <Button data-testid="btn-secondary" variant="secondary">Tekrar oynat</Button>
        <Button data-testid="btn-danger" variant="danger">Dersten çık</Button>
        <Button disabled>Kapalı</Button>
      </div>
      <div data-testid="video-ok">
        <SignVideo sign={sign({ video: "/dev/clip.webm" })} />
      </div>
      <div data-testid="video-verified">
        <SignVideo sign={sign({ video: "/dev/clip.webm", verified: true })} />
      </div>
      <div data-testid="video-broken">
        <SignVideo sign={sign({ video: "/dev/missing.webm", verified: true })} />
      </div>
      <div data-testid="anim-ok">
        <SignAnimation src="/poses/sample-wave.json" />
      </div>
      <div data-testid="anim-broken">
        <SignAnimation src="/poses/missing.json" />
      </div>
      <div className="relative h-56 overflow-hidden rounded-2xl [&_.sheet]:absolute">
        <FeedbackSheet state="correct" onContinue={() => setContinues((n) => n + 1)} testId="sheet-correct" />
      </div>
      <div className="relative h-56 overflow-hidden rounded-2xl [&_.sheet]:absolute">
        <FeedbackSheet state="wrong" answer="anne" onContinue={() => setContinues((n) => n + 1)} testId="sheet-wrong" />
      </div>
      <p>
        Devam sayısı: <span data-testid="continues">{continues}</span>
      </p>
    </main>
  );
}
