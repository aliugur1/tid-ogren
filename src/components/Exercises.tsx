"use client";

import { useState } from "react";
import type { Sign } from "@/lib/content";
import type { Exercise } from "@/lib/exercises";
import type { Pair } from "@/lib/session";
import { Button } from "./Button";
import { SignVideo } from "./SignVideo";

// Right answers go into the DOM only for the e2e tests (playwright.config.ts sets this), never in production.
const E2E = process.env.NEXT_PUBLIC_E2E === "1";
const test = (value: string | boolean) => (E2E ? String(value) : undefined);

type ById = Map<string, Sign>;

export function OptionExercise({
  exercise, byId, locked, onAnswer,
}: {
  exercise: Extract<Exercise, { type: "video-to-text" | "text-to-video" }>;
  byId: ById;
  locked: boolean;
  onAnswer: (choice: string) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const forward = exercise.type === "video-to-text";
  const sign = byId.get(exercise.signId)!;
  const pick = (o: string) => {
    setPicked(o);
    onAnswer(o);
  };
  const state = (o: string) => (!locked ? "" : o === exercise.answer ? "is-correct" : o === picked ? "is-wrong" : "");

  return (
    <div data-testid={`exercise-${exercise.type}`} className="flex flex-col gap-5">
      <h2 className="text-2xl font-extrabold">{forward ? "Bu işaret ne anlama geliyor?" : `Hangisi "${sign.tr}" işareti?`}</h2>
      {forward && <SignVideo key={sign.id} sign={sign} />}
      <div className={forward ? "flex flex-col gap-3" : "grid grid-cols-2 gap-3"}>
        {exercise.options.map((o) => (
          <Button
            key={o}
            variant="secondary"
            data-testid="option"
            data-correct={test(o === exercise.answer)}
            className={`${state(o)} ${forward ? "w-full" : "p-2!"}`}
            disabled={locked}
            onClick={() => pick(o)}
          >
            {forward ? o : <div className="w-full"><SignVideo key={o} sign={byId.get(o)!} compact /></div>}
          </Button>
        ))}
      </div>
    </div>
  );
}

const shuffled = <T,>(items: T[]) => [...items].sort(() => Math.random() - 0.5);

// Tap a video, then the word it means. Tapping a paired tile again undoes that pair.
export function MatchExercise({
  exercise, byId, locked, onAnswer,
}: {
  exercise: Extract<Exercise, { type: "match" }>;
  byId: ById;
  locked: boolean;
  onAnswer: (pairs: Pair[]) => void;
}) {
  const [words] = useState(() => shuffled(exercise.pairs.map((p) => ({ signId: p.signId, word: p.word }))));
  const [selected, setSelected] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Pair[]>([]);

  const number = (pred: (p: Pair) => boolean) => {
    const i = pairs.findIndex(pred);
    return i < 0 ? null : i + 1;
  };

  const tapVideo = (signId: string) => {
    if (locked) return;
    if (pairs.some((p) => p.signId === signId)) {
      setPairs(pairs.filter((p) => p.signId !== signId));
      setSelected(null);
    } else setSelected(signId);
  };

  const tapWord = (word: string) => {
    if (locked || selected === null) return;
    const next = [...pairs.filter((p) => p.word !== word), { signId: selected, word }];
    setPairs(next);
    setSelected(null);
    if (next.length === exercise.pairs.length) onAnswer(next);
  };

  return (
    <div data-testid="exercise-match" className="flex flex-col gap-5">
      <h2 className="text-2xl font-extrabold">Işaretleri anlamlarıyla eşleştir</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-3">
          {exercise.pairs.map((p) => (
            <Button
              key={p.signId}
              variant="secondary"
              data-testid="match-video"
              data-sign-id={test(p.signId)}
              aria-pressed={selected === p.signId}
              aria-label={`İşaret ${exercise.pairs.indexOf(p) + 1}${number((x) => x.signId === p.signId) ? `, eşleşti ${number((x) => x.signId === p.signId)}` : ""}`}
              className="p-2!"
              disabled={locked}
              onClick={() => tapVideo(p.signId)}
            >
              <div className="w-full">
                <SignVideo key={p.signId} sign={byId.get(p.signId)!} compact />
              </div>
              {number((x) => x.signId === p.signId) && <span aria-hidden>{number((x) => x.signId === p.signId)}</span>}
            </Button>
          ))}
        </div>
        <div className="flex flex-col gap-3">
          {words.map((w) => (
            <Button
              key={w.word}
              variant="secondary"
              data-testid="match-word"
              data-sign-id={test(w.signId)}
              className="h-full"
              disabled={locked}
              onClick={() => tapWord(w.word)}
            >
              {w.word}
              {number((x) => x.word === w.word) && <span aria-hidden>{number((x) => x.word === w.word)}</span>}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
