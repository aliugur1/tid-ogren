"use client";

import { X } from "@phosphor-icons/react";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Sign } from "@/lib/content";
import { buildLesson } from "@/lib/exercises";
import { currentStreak } from "@/lib/progress";
import { answer, createSession, next, results, type Choice, type Session } from "@/lib/session";
import { useIsClient, useProgress } from "@/lib/useProgress";
import { FeedbackSheet } from "./FeedbackSheet";
import { MatchExercise, OptionExercise } from "./Exercises";
import { Mascot } from "./Mascot";
import { ProgressBar } from "./ProgressBar";

type Props = { lessonId: string; signs: Sign[]; pool: Sign[] };

// The lesson is random, so it is only built on the client after hydration.
export function LessonPlayer(props: Props) {
  return useIsClient() ? <Player {...props} /> : <main className="mx-auto w-full max-w-md p-5">Ders hazırlanıyor</main>;
}

// Props are read once on purpose: a lesson in progress must not reshuffle if the parent re-renders.
function Player({ lessonId, signs, pool }: Props) {
  const { record } = useProgress();
  const [start] = useState(() => {
    const exercises = buildLesson(signs, pool, Math.random);
    return { session: createSession(exercises), total: exercises.length };
  });
  const [session, setSession] = useState<Session>(start.session);
  const total = start.total;
  const [streak, setStreak] = useState(0);
  const [byId] = useState(() => new Map(pool.map((s) => [s.id, s])));
  const quitDialog = useRef<HTMLDialogElement>(null);

  if (session.done) {
    return (
      <main className="mx-auto flex w-full max-w-md flex-col items-center gap-5 p-5 pt-12 text-center">
        <Mascot size={128} mood={session.completedWithMisses ? "happy" : "cheer"} />
        <h1 className="text-3xl font-extrabold">Ders tamamlandı!</h1>
        <p>Doğru cevap: {session.correctCount}</p>
        <p>
          Seri: <span data-testid="streak">{streak}</span> gün
        </p>
        {session.completedWithMisses && (
          <p data-testid="misses" className="font-bold">
            Bazı işaretler hâlâ zor. Tekrar derslerinde yeniden karşına çıkacaklar.
          </p>
        )}
        <Link href="/" className="btn btn-primary w-full">
          Ana sayfaya dön
        </Link>
      </main>
    );
  }

  const exercise = session.current!;
  // Leaving loses this lesson's progress, so ask once there is something to lose.
  const hasProgress = session.correctCount > 0;
  const locked = session.feedback !== null;
  const onAnswer = (choice: Choice) => setSession((s) => answer(s, choice));
  const onContinue = () => {
    const after = next(session);
    setSession(after);
    if (after.done) setStreak(currentStreak(record(lessonId, results(after)), new Date()));
  };

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-5 pb-64">
      <div className="flex items-center gap-4">
        {hasProgress ? (
          <button type="button" aria-label="Dersten çık" className="text-muted" onClick={() => quitDialog.current?.showModal()}>
            <X size={28} weight="bold" aria-hidden />
          </button>
        ) : (
          <Link href="/" aria-label="Dersten çık" className="text-muted">
            <X size={28} weight="bold" aria-hidden />
          </Link>
        )}
        <div className="flex-1">
          <ProgressBar value={total ? session.correctCount / total : 0} label="Ders ilerlemesi" />
        </div>
      </div>
      {exercise.type === "match" ? (
        <MatchExercise key={`${session.queue.length}-${session.round}-${session.correctCount}`} exercise={exercise} byId={byId} locked={locked} onAnswer={onAnswer} />
      ) : (
        <OptionExercise key={`${session.queue.length}-${session.round}-${session.correctCount}-${exercise.signId}-${exercise.type}`} exercise={exercise} byId={byId} locked={locked} onAnswer={onAnswer} />
      )}
      <dialog ref={quitDialog} aria-labelledby="quit-title" className="quit-dialog" data-testid="quit-dialog">
        <h2 id="quit-title" className="text-xl font-extrabold">Dersten çıkılsın mı?</h2>
        <p className="text-muted">Bu dersteki ilerlemen kaybolur.</p>
        <form method="dialog" className="mt-4 flex flex-col gap-3">
          <button className="btn btn-primary" autoFocus>Derse devam et</button>
          <Link href="/" className="btn btn-danger">Çık</Link>
        </form>
      </dialog>
      {session.feedback && (
        <FeedbackSheet
          state={session.feedback.correct ? "correct" : "wrong"}
          answer={exercise.type === "video-to-text" ? exercise.answer : undefined}
          onContinue={onContinue}
        />
      )}
    </main>
  );
}
