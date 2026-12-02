"use client";

import { CheckCircle } from "@phosphor-icons/react";
import Link from "next/link";
import type { Unit } from "@/lib/content";
import { currentStreak } from "@/lib/progress";
import { dueSignIds } from "@/lib/review";
import { useProgress } from "@/lib/useProgress";
import { Mascot } from "./Mascot";

export function Roadmap({ units }: { units: Unit[] }) {
  const { progress, ready } = useProgress();
  // No Date during server render (Next flags it as unstable); streak and due count only exist on the client.
  const now = ready ? new Date() : null;
  const known = new Set(units.flatMap((u) => u.lessons.flatMap((l) => l.signIds)));
  // Only count review items that still exist in the lesson content
  const due = now ? dueSignIds(progress.cards, now).filter((id) => known.has(id)).length : 0;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-8 p-5 pb-16">
      <header className="flex items-center gap-4">
        <Mascot size={72} />
        <div>
          <h1 className="text-3xl font-extrabold">TİD Öğren</h1>
          <p className="text-muted">
            Seri: <span data-testid="home-streak">{now ? currentStreak(progress, now) : 0}</span> gün
          </p>
        </div>
      </header>

      {due > 0 && (
        <Link href="/review" className="btn btn-primary w-full">
          Tekrar ({due})
        </Link>
      )}

      {units.map((unit) => (
        <section key={unit.id} className="flex flex-col gap-3">
          <h2 className="text-xl font-extrabold">{unit.title}</h2>
          <div className="grid grid-cols-2 gap-3">
            {unit.lessons.map((lesson, i) => {
              const done = progress.completedLessons.includes(lesson.id);
              return (
                <Link
                  key={lesson.id}
                  href={`/lesson/${lesson.id}`}
                  data-lesson-id={lesson.id}
                  data-done={String(done)}
                  aria-label={`Ders ${i + 1}${done ? ", tamamlandı" : ""}`}
                  className="btn btn-secondary"
                >
                  Ders {i + 1}
                  {done && <CheckCircle size={22} weight="fill" aria-hidden />}
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </main>
  );
}
