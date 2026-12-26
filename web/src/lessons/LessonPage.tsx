import type { ClearableStore } from '../bug-hunt/progress.ts';
import type { LoadedExperiments } from '../experiments/loadExperiments.ts';
import { Loading } from '../Loading.tsx';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { LessonScreen } from './LessonScreen.tsx';
import type { LessonSpec } from './lessonSpec.ts';
import { useLessonText, type LessonText } from './useLessonText.ts';

interface LessonPageProps {
  /** The one that the address leads to. */
  lesson: LessonSpec;
  /** A text that's here already, for a page that the build wrote. */
  ready?: LessonText;
  experiments?: LoadedExperiments;
  store: ClearableStore;
  startRun?: StartRun | undefined;
}

/** Opens a lesson once its text has arrived. */
export function LessonPage({ lesson, ready, experiments, store, startRun }: LessonPageProps) {
  const { shown, missing } = useLessonText(lesson, ready);
  if (!shown) return <Loading shape="article" title={lesson.title} />;
  return (
    <LessonScreen
      {...shown}
      chosen={lesson}
      missing={missing}
      experiments={experiments}
      store={store}
      startRun={startRun}
    />
  );
}
