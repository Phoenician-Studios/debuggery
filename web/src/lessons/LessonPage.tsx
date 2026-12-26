import { Loading } from '../Loading.tsx';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { loadPageFile } from '../loadPageFile.ts';
import { useLoaded } from '../useLoaded.ts';
import { LessonScreen } from './LessonScreen.tsx';
import type { LessonSpec } from './lessonSpec.ts';
import { loadLessonParts } from './loadLessonParts.ts';

interface LessonPageProps {
  lesson: LessonSpec;
  store: ClearableStore;
  startRun?: StartRun | undefined;
}

/** Opens a lesson once its text has arrived. */
export function LessonPage({ lesson, store, startRun }: LessonPageProps) {
  const parts = useLoaded(() => loadPageFile(`lesson.${lesson.id}`, () => loadLessonParts(lesson)));
  if (!parts) return <Loading shape="article" title={lesson.title} />;
  return <LessonScreen lesson={lesson} parts={parts} store={store} startRun={startRun} />;
}
