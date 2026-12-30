import { levels } from '../catalog/levels.ts';
import { loadBestScores } from '../best-scores/bestScores.ts';
import type { KeyValueStore } from '../storage/store.ts';
import { problemHref } from '../addresses/hrefs.ts';
import { skills } from '../concepts/skills.ts';
import { filtersHref, languages } from '../level-list/filters.ts';
import { problems } from '../catalog/problems.ts';
import { loadSolved } from '../problem-notebook/notebook.ts';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import { bugsToTry, problemsToTry } from './toTry.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { findTrack } from '../subjects/tracks.ts';
import '../lesson-links/lesson-links.css';

/** What a reader can try the lesson on: a few bugs of the same kind, and the Problems closest to it. */
export function LessonPractice({ lesson, store }: { lesson: LessonSpec; store: KeyValueStore }) {
  const isTakenOver = useIsTakenOver();
  const bugs = bugsToTry(lesson, levels, isTakenOver ? loadBestScores(store) : {});
  const solvedProblems = isTakenOver ? loadSolved(store) : [];
  // Problems are written in TypeScript, so they only fit the tracks that use it.
  const related = findTrack(lesson.track).runsInBrowser
    ? problemsToTry(lesson, problems, solvedProblems)
    : [];
  if (!bugs && related.length === 0) return null;
  return (
    <section>
      <h2>Try it yourself</h2>
      <ul className="onward">
        {bugs && (
          <li>
            <a href={filtersHref(bugs)}>Find a bug yourself</a>
            <span>
              Bug Hunt
              {bugs.language && ` · ${languages[bugs.language]}`}
              {bugs.skill && ` · ${skills[bugs.skill]}`}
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
