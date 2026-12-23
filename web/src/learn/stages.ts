import type { LessonSpec } from '../lessons/lessonSpec.ts';
import type { Stage } from '../lessons/tracks.ts';

export interface StageLessons {
  /** Undefined when the track is one plain list. */
  stage: Stage | undefined;
  lessons: readonly LessonSpec[];
}

/** Splits a track's lessons into its stages, leaving out the ones that have no lessons yet. */
export function byStage(
  lessons: readonly LessonSpec[],
  stages: readonly Stage[] | undefined,
): StageLessons[] {
  if (!stages) return [{ stage: undefined, lessons }];
  return stages
    .map((stage) => ({ stage, lessons: lessons.filter((lesson) => lesson.stage === stage.id) }))
    .filter((group) => group.lessons.length > 0);
}

/** The time some lessons or pages take together, such as "45 min" or "1 h 5 min". */
export function readingTime(pages: readonly { minutes: number }[]): string {
  const total = pages.reduce((sum, { minutes }) => sum + minutes, 0);
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}
