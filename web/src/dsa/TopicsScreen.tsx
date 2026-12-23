import { depthNames } from '../learn/depthNames.ts';
import { learnHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { topics } from './catalog.ts';
import { topicHref } from './dsaRoute.ts';
import type { TopicSubject } from './subjects.ts';
import type { TopicKind } from './topic.ts';

export function TopicsScreen({ subject }: { subject: TopicSubject }) {
  const headingRef = usePageHeading();
  return (
    <div className="practice-list">
      <a className="back-link" href={learnHref}>
        ← Learn
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {subject.title}
      </h1>
      <p>{subject.about} Every page can switch between TypeScript, Java and Python.</p>
      {subject.groups.map(({ kind, title }) => (
        <section key={kind} aria-labelledby={`topics-${kind}`}>
          <h2 id={`topics-${kind}`}>{title}</h2>
          <TopicList kind={kind} />
        </section>
      ))}
    </div>
  );
}

function TopicList({ kind }: { kind: TopicKind }) {
  return (
    <ol className="practice-list__items">
      {topics
        .filter((topic) => topic.kind === kind)
        .map((topic) => (
          <li key={topic.id}>
            <a className="practice-card" href={topicHref(topic)}>
              <span className="practice-card__title">{topic.title}</span>
              <span>{topic.summary}</span>
              <span className="practice-card__meta">
                {depthNames[topic.depth]} · {topic.minutes} min
              </span>
            </a>
          </li>
        ))}
    </ol>
  );
}
