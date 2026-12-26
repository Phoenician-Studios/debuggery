import type { BuiltPage } from '../builtPage.ts';
import { loadExperiments } from '../experiments/loadExperiments.ts';
import { lessonHref } from '../addresses/hrefs.ts';
import { findLesson } from './catalog.ts';
import { loadSuggest } from '../next-step/loadSuggest.ts';
import { experimentsIn } from './lesson.ts';
import { lessonAfter } from './lessonAfter.ts';
import { LessonScreen } from './LessonScreen.tsx';
import { loadLessonParts } from './loadLessonParts.ts';
import '../practice/practice.css';

/** Gets a lesson ready to draw at once, for the build to write and for the browser to take over. */
export async function openBuiltLesson(lessonId: string): Promise<BuiltPage> {
  const lesson = findLesson(lessonId);
  if (!lesson) throw new Error(`There’s no lesson called ${lessonId}`);
  const parts = await loadLessonParts(lesson);
  const experiments = await loadExperiments(experimentsIn(parts));
  if (!lessonAfter(lesson, [])) await loadSuggest();
  return {
    address: lessonHref(lessonId),
    render: ({ store }) => (
      <LessonScreen lesson={lesson} parts={parts} store={store} experiments={experiments} />
    ),
  };
}
