import { z } from "zod";
import signsJson from "../../content/signs.json";
import unitsJson from "../../content/units.json";

export const SignSchema = z.object({
  id: z.string().min(1),
  tr: z.string().min(1),
  video: z.string().min(1).nullable(),
  animation: z.string().min(1).nullable().optional(), // hand pose clip (see lib/pose.ts), an alternative to video
  poster: z.string().min(1),
  description: z.string().optional(),
  category: z.string().min(1),
  verified: z.boolean(),
  variant: z.string().optional(),
});

export const LessonSchema = z.object({
  id: z.string().min(1),
  signIds: z.array(z.string().min(1)),
});

export const UnitSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  lessons: z.array(LessonSchema),
});

export type Sign = z.infer<typeof SignSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type Unit = z.infer<typeof UnitSchema>;
export type Mode = "dev" | "prod";

// Exercises need 4 options, so a lesson with fewer playable signs is dropped.
const MIN_LESSON_SIGNS = 4;

const unique = (ids: string[], what: string) => {
  const dup = ids.find((id, i) => ids.indexOf(id) !== i);
  if (dup) throw new Error(`Duplicate ${what} id: ${dup}`);
};

export function parseContent(rawSigns: unknown, rawUnits: unknown, mode: Mode) {
  const allSigns = z.array(SignSchema).parse(rawSigns);
  const allUnits = z.array(UnitSchema).parse(rawUnits);

  unique(allSigns.map((s) => s.id), "sign");
  unique(allUnits.map((u) => u.id), "unit");
  unique(allUnits.flatMap((u) => u.lessons.map((l) => l.id)), "lesson");

  const known = new Set(allSigns.map((s) => s.id));
  for (const l of allUnits.flatMap((u) => u.lessons))
    for (const id of l.signIds)
      if (!known.has(id)) throw new Error(`Lesson ${l.id} references unknown sign: ${id}`);

  if (mode === "dev") return { signs: allSigns, units: allUnits };

  const signs = allSigns.filter((s) => s.verified && (s.video !== null || !!s.animation));
  const playable = new Set(signs.map((s) => s.id));
  const units = allUnits
    .map((u) => ({
      ...u,
      lessons: u.lessons
        .map((l) => ({ ...l, signIds: l.signIds.filter((id) => playable.has(id)) }))
        .filter((l) => l.signIds.length >= MIN_LESSON_SIGNS),
    }))
    .filter((u) => u.lessons.length > 0);
  return { signs, units };
}

export const loadContent = (mode: Mode) => parseContent(signsJson, unitsJson, mode);

// "prod" only teaches signs with a verified video; set NEXT_PUBLIC_CONTENT_MODE=prod once real, verified videos exist.
export const contentMode: Mode = process.env.NEXT_PUBLIC_CONTENT_MODE === "prod" ? "prod" : "dev";
export const getContent = () => loadContent(contentMode);
