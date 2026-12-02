"use client";

import { useMemo, useSyncExternalStore } from "react";
import { PROGRESS_KEY, browserStorage, parseProgress, recordLesson, save, type Progress } from "./progress";
import type { SignResult } from "./session";

// localStorage as an external store: the server snapshot is empty, the client snapshot is the saved progress.
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb); // other tabs
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function snapshot(): string | null {
  try {
    return browserStorage()?.getItem(PROGRESS_KEY) ?? null;
  } catch {
    return null;
  }
}

// False while rendering on the server and during hydration, true afterwards.
export const useIsClient = () => useSyncExternalStore(() => () => {}, () => true, () => false);

export function useProgress() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  const progress: Progress = useMemo(() => parseProgress(raw), [raw]);
  const ready = useIsClient();

  // Returns the saved progress so the caller can show the new streak right away.
  const record = (lessonId: string, results: SignResult[]): Progress => {
    const next = recordLesson(parseProgress(snapshot()), lessonId, results, new Date());
    save(browserStorage(), next);
    notify();
    return next;
  };

  return { progress, ready, record };
}
