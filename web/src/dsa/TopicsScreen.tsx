import { learnHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { topics } from './catalog.ts';
import { topicHref } from './dsaRoute.ts';

export function TopicsScreen() {
  const headingRef = usePageHeading();
  return (
    <div className="practice-list">
      <a className="back-link" href={learnHref}>
        ← Learn
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        Data structures
      </h1>
      <p>
        How each one works, how to build it yourself in more than one way, and what your language
        already gives you. Every page can switch between TypeScript, Java and Python.
      </p>
      <ol className="practice-list__items">
        {topics.map(({ id, title, summary, minutes }) => (
          <li key={id}>
            <a className="practice-card" href={topicHref(id)}>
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
