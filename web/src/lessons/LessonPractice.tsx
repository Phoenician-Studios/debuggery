import { levels } from '../bug-hunt/catalog.ts';
import { loadBestScores, type KeyValueStore } from '../bug-hunt/progress.ts';
import { levelHref } from '../bug-hunt/useHashRoute.ts';
import { languages } from '../level-list/filters.ts';
import { problemHref } from '../practice/practiceRoute.ts';
import { problems } from '../problems/catalog.ts';
import { loadSolved } from '../problems/notebook.ts';
import type { LessonSpec } from './lessonSpec.ts';
import { levelToTry, problemsToTry } from './toTry.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { findTrack } from './tracks.ts';
import './lesson-links.css';

/** What a reader can try the lesson on: a bug it explains, and the Problems closest to it. */
export function LessonPractice({ lesson, store }: { lesson: LessonSpec; store: KeyValueStore }) {
  const isTakenOver = useIsTakenOver();
  const level = levelToTry(lesson, levels, isTakenOver ? loadBestScores(store) : {});
  const solvedProblems = isTakenOver ? loadSolved(store) : [];
  // Problems are written in TypeScript, so they only fit the tracks that use it.
  const related = findTrack(lesson.track).runsInBrowser
    ? problemsToTry(lesson, problems, solvedProblems)
    : [];
  if (!level && related.length === 0) return null;
  return (
    <section>
      <h2>Try it yourself</h2>
      <ul className="onward">
        {level && (
          <li>
            {/* Its title stays out, because this lesson has just explained the cause. */}
            <a href={levelHref(level.id)}>Find a bug that comes from this</a>
            <span>
              Bug Hunt · {languages[level.language]} · {level.difficulty} · {level.minutes} min
            </span>
          </li>
        )}
        {related.map(({ id, title, difficulty }) => (
          <li key={id}>
            <a href={problemHref(id)}>{title}</a>
            <span>
              Coding problem · {difficulty}
              {solvedProblems.includes(id) && ' · solved'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
