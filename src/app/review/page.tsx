"use client";

import Link from "next/link";
import { useState } from "react";
import { LessonPlayer } from "@/components/LessonPlayer";
import { Mascot } from "@/components/Mascot";
import { getContent } from "@/lib/content";
import type { Progress } from "@/lib/progress";
import { dueSignIds } from "@/lib/review";
import { useProgress } from "@/lib/useProgress";

const MAX_REVIEW_SIGNS = 6;

export default function ReviewPage() {
  const { progress, ready } = useProgress();
  if (!ready) return <main className="mx-auto w-full max-w-md p-5">Yükleniyor</main>;
  return <Review initial={progress} />;
}

// Mounted once progress is loaded. The due signs are fixed at that moment, so finishing the
// session (which pushes their review dates forward) does not swap the player for the empty state.
function Review({ initial }: { initial: Progress }) {
  const [{ signs, pool }] = useState(() => {
    const all = getContent().signs;
    const byId = new Map(all.map((s) => [s.id, s]));
    const due = dueSignIds(initial.cards, new Date())
      .filter((id) => byId.has(id))
      .slice(0, MAX_REVIEW_SIGNS)
      .map((id) => byId.get(id)!);
    return { signs: due, pool: all };
  });

  if (signs.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-col items-center gap-5 p-5 pt-12 text-center">
        <Mascot size={128} />
        <h1 className="text-2xl font-extrabold">Bugün tekrar yok</h1>
        <p className="text-muted">Öğrendiğin işaretler tekrar zamanı gelince burada görünecek.</p>
        <Link href="/" className="btn btn-primary w-full">
          Ana sayfaya dön
        </Link>
      </main>
    );
  }
  return <LessonPlayer lessonId="review" signs={signs} pool={pool} />;
}
