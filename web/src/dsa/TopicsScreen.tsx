import { depthNames } from '../subjects/depthNames.ts';
import { learnHref, topicHref, topicsHref } from '../addresses/hrefs.ts';
import type { KeyValueStore } from '../storage/store.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { topics } from '../catalog/topics.ts';
import { findLanguage, type LanguageId } from '../languages/languages.ts';
import { LanguageSwitch } from '../language-switch/LanguageSwitch.tsx';
import type { TopicSubject } from '../subjects/topicSubjects.ts';
import type { TopicKind } from '../subjects/topicSubjects.ts';
import { useLanguageChoice } from '../language-switch/useLanguageChoice.ts';

interface TopicsScreenProps {
  subject: TopicSubject;
  /** The one the address names. Without it, the list opens in the one the reader chose last. */
  language: LanguageId | undefined;
  store: KeyValueStore;
}

export function TopicsScreen({ subject, language: namedLanguage, store }: TopicsScreenProps) {
  const headingRef = usePageHeading();
  const [language, chooseLanguage] = useLanguageChoice(store, namedLanguage, (chosen) =>
    topicsHref(subject.id, chosen),
  );
  return (
    <div className="practice-list">
      <a className="back-link" href={learnHref}>
        ← Learn
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {subject.title} in {findLanguage(language).name}
      </h1>
      <p>{subject.about}</p>
      <LanguageSwitch language={language} onChange={chooseLanguage} />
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
