import type { LessonSpec } from '../catalog/lessonSpec.ts';
import type { LoadedExperiments } from '../experiments/loadExperiments.ts';
import type { LanguageId } from '../languages/languages.ts';
import { Loading } from '../Loading.tsx';
import type { StartRun } from '../runner/useProjectRunner.ts';
import type { ClearableStore } from '../storage/store.ts';
import { LessonScreen } from './LessonScreen.tsx';
import { useLessonText, type LessonText } from './useLessonText.ts';

interface LessonPageProps {
  /** The one that the address leads to. */
  lesson: LessonSpec;
  /** The language that the address names, if any. */
  language: LanguageId | undefined;
  /** A text that's here already, for a page that the build wrote. */
  ready?: LessonText;
  experiments?: LoadedExperiments;
  store: ClearableStore;
  startRun?: StartRun | undefined;
}

/** Opens a lesson once its text has arrived. */
export function LessonPage({
  lesson,
  language,
  ready,
  experiments,
  store,
  startRun,
}: LessonPageProps) {
  const { shown, missing } = useLessonText(lesson, ready);
  if (!shown) return <Loading shape="article" title={lesson.title} />;
  return (
    <LessonScreen
      {...shown}
      chosen={lesson}
      missing={missing}
      language={language}
      experiments={experiments}
      store={store}
      startRun={startRun}
    />
  );
}
