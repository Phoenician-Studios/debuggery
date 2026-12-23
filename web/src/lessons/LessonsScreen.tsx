import { lessonHref, problemsHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { lessons } from './catalog.ts';

export function LessonsScreen() {
  const headingRef = usePageHeading();
  return (
    <div className="practice-list">
      <h1 ref={headingRef} tabIndex={-1}>
        Lessons
      </h1>
      <p>
        Short reads on how JavaScript and TypeScript work. Change any example and run it to see what
        happens, then use the idea in a <a href={problemsHref}>problem</a>.
      </p>
      <ol className="practice-list__items">
        {lessons.map(({ id, title, summary, minutes }) => (
          <li key={id}>
            <a className="practice-card" href={lessonHref(id)}>
              <span className="practice-card__title">{title}</span>
              <span>{summary}</span>
              <span className="practice-card__meta">{minutes} min</span>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
