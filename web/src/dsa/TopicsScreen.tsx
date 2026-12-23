import { learnHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { topics } from './catalog.ts';
import { topicHref } from './dsaRoute.ts';
import type { TopicSpec } from './topic.ts';

export function TopicsScreen() {
  const headingRef = usePageHeading();
  return (
    <div className="practice-list">
      <a className="back-link" href={learnHref}>
        ← Learn
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        Data structures and algorithms
      </h1>
      <p>
        How each one works, how to write it yourself in more than one way, and what your language
        already gives you. Every page can switch between TypeScript, Java and Python.
      </p>
      <TopicList title="Data structures" kind="structure" />
      <TopicList title="Algorithms" kind="algorithm" />
    </div>
  );
}

function TopicList({ title, kind }: { title: string; kind: TopicSpec['kind'] }) {
  const headingId = `topics-${kind}`;
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      <ol className="practice-list__items">
        {topics
          .filter((topic) => topic.kind === kind)
          .map(({ id, title: name, summary, minutes }) => (
            <li key={id}>
              <a className="practice-card" href={topicHref(id)}>
                <span className="practice-card__title">{name}</span>
                <span>{summary}</span>
                <span className="practice-card__meta">{minutes} min</span>
              </a>
            </li>
          ))}
      </ol>
    </section>
  );
}
