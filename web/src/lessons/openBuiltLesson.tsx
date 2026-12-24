import type { BuiltPage } from '../builtPage.ts';
import { loadExperiments } from '../experiments/loadExperiments.ts';
import { lessonHref } from '../practice/practiceRoute.ts';
import { findLesson } from './catalog.ts';
import { experimentsIn } from './lesson.ts';
import { LessonScreen } from './LessonScreen.tsx';
import { loadLessonParts } from './loadLessonParts.ts';
import '../practice/practice.css';

/** Gets a lesson ready to draw at once, for the build to write and for the browser to take over. */
export async function openBuiltLesson(lessonId: string): Promise<BuiltPage> {
  const lesson = findLesson(lessonId);
  if (!lesson) throw new Error(`There’s no lesson called ${lessonId}`);
  const parts = await loadLessonParts(lesson);
  const experiments = await loadExperiments(experimentsIn(parts));
  return {
    address: lessonHref(lessonId),
    render: (store) => (
      <LessonScreen lesson={lesson} parts={parts} store={store} experiments={experiments} />
    ),
  };
}
