import type { StartRun } from '../runner/useProjectRunner.ts';
import { useLoaded } from '../useLoaded.ts';
import { LessonScreen } from './LessonScreen.tsx';
import type { LessonSpec } from './lessonSpec.ts';
import { loadLessonParts } from './loadLessonParts.ts';

interface LessonPageProps {
  lesson: LessonSpec;
  startRun?: StartRun | undefined;
}

/** Opens a lesson once its text has arrived. */
export function LessonPage({ lesson, startRun }: LessonPageProps) {
  const parts = useLoaded(() => loadLessonParts(lesson));
  if (!parts) return <p className="notice">Loading…</p>;
  return <LessonScreen lesson={lesson} parts={parts} startRun={startRun} />;
}
