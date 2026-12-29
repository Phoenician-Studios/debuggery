import type { BuiltPage } from '../page-loading/builtPage.ts';
import type { Suggester } from '../next-step/suggesterContext.ts';
import { loadExperiments } from '../experiments/loadExperiments.ts';
import { lessonHref } from '../addresses/hrefs.ts';
import { findLesson } from '../catalog/lessons.ts';
import { experimentsIn } from './lesson.ts';
import { inOtherLanguages } from '../catalog/inLanguage.ts';
import { lessonAfter } from './lessonAfter.ts';
import { LessonPage } from './LessonPage.tsx';
import { loadLessonParts } from './loadLessonParts.ts';
import '../practice/practice.css';

/** Gets a lesson ready to draw at once, for the build to write and for the browser to take over. */
export async function openBuiltLesson(
  lessonId: string,
  loadSuggest: Suggester['load'],
): Promise<BuiltPage> {
  const lesson = findLesson(lessonId);
  if (!lesson) throw new Error(`There’s no lesson called ${lessonId}`);
  const parts = await loadLessonParts(lesson);
  const experiments = await loadExperiments(experimentsIn(parts));
  if (!lessonAfter(lesson, [])) await loadSuggest();
  const ready = { lesson, parts };
  return {
    address: lessonHref(lessonId),
    alsoAt: inOtherLanguages(lesson).map(({ id }) => lessonHref(id)),
    render: ({ store, route }) => (
      <LessonPage
        lesson={(route.screen === 'lesson' && findLesson(route.lessonId)) || lesson}
        language={route.screen === 'lesson' ? route.language : undefined}
        ready={ready}
        experiments={experiments}
        store={store}
      />
    ),
  };
}
