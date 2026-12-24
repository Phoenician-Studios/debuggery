import { depthNames } from '../learn/depthNames.ts';
import { learnHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { topics } from './catalog.ts';
import { topicHref } from './dsaRoute.ts';
import { findLanguage, type LanguageId } from './languages.ts';
import { LanguageSwitch } from './LanguageSwitch.tsx';
import type { TopicSubject } from './subjects.ts';
import type { TopicKind } from './topic.ts';

interface TopicsScreenProps {
  subject: TopicSubject;
  /** The language its pages open in. */
  language: LanguageId;
  onLanguageChange: (language: LanguageId) => void;
}

export function TopicsScreen({ subject, language, onLanguageChange }: TopicsScreenProps) {
  const headingRef = usePageHeading();
  return (
    <div className="practice-list">
      <a className="back-link" href={learnHref}>
        ← Learn
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {subject.title} in {findLanguage(language).name}
      </h1>
      <p>{subject.about}</p>
      <LanguageSwitch language={language} onChange={onLanguageChange} />
      {subject.groups.map(({ kind, title }) => (
        <section key={kind} aria-labelledby={`topics-${kind}`}>
          <h2 id={`topics-${kind}`}>{title}</h2>
          <TopicList kind={kind} language={language} />
        </section>
      ))}
    </div>
  );
}

function TopicList({ kind, language }: { kind: TopicKind; language: LanguageId }) {
  return (
    <ol className="practice-list__items">
      {topics
        .filter((topic) => topic.kind === kind)
        .map((topic) => (
          <li key={topic.id}>
            <a className="practice-card" href={topicHref(topic, language)}>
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
