import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/LessonPlayer";
import { getContent } from "@/lib/content";

// Every lesson id is prerendered (generateStaticParams), so there is no per-link shell to share; a blocking route also keeps the 404 status for unknown ids.
export const instant = false;

export function generateStaticParams() {
  return getContent().units.flatMap((u) => u.lessons.map((l) => ({ id: l.id })));
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { signs, units } = getContent();
  const unit = units.find((u) => u.lessons.some((l) => l.id === id));
  const lesson = unit?.lessons.find((l) => l.id === id);
  if (!unit || !lesson) notFound();

  const byId = new Map(signs.map((s) => [s.id, s]));
  const pick = (ids: string[]) => ids.map((i) => byId.get(i)!);
  // Distractors come from the whole unit so options are plausible but not from the same two or three signs
  const pool = pick([...new Set(unit.lessons.flatMap((l) => l.signIds))]);
  return <LessonPlayer lessonId={lesson.id} signs={pick(lesson.signIds)} pool={pool} />;
}
