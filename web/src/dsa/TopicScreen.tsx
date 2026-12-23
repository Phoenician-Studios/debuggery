import { use, useRef, type ReactNode } from 'react';
import { problemHref } from '../practice/practiceRoute.ts';
import { ProseHtml } from '../practice/Prose.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { problems } from '../problems/catalog.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { loadTopicContent, topics, type LoadContent } from './catalog.ts';
import { CostTable } from './CostTable.tsx';
import { topicHref, topicsHref } from './dsaRoute.ts';
import { LanguageExample } from './LanguageExample.tsx';
import { findLanguage, type LanguageId } from './languages.ts';
import { LanguageSwitch } from './LanguageSwitch.tsx';
import type { TopicSpec } from './topic.ts';
import { useKeepPlace } from './useKeepPlace.ts';

interface TopicScreenProps {
  topic: TopicSpec;
  language: LanguageId;
  onLanguageChange: (language: LanguageId) => void;
  startRun?: StartRun | undefined;
  loadContent?: LoadContent | undefined;
}

export default function TopicScreen({
  topic,
  language,
  onLanguageChange,
  startRun,
  loadContent = loadTopicContent,
}: TopicScreenProps) {
  const { overviewHtml, builds, languageNotes } = use(loadContent(topic.id));
  const headingRef = usePageHeading();
  const pageRef = useRef<HTMLElement>(null);
  const rememberPlace = useKeepPlace(pageRef, language);
  const next = topics[topics.indexOf(topic) + 1];
  const { name } = findLanguage(language);
  const buildTitle = (id: string) => topic.builds.find((build) => build.id === id)?.title ?? id;

  const changeLanguage = (chosen: LanguageId) => {
    rememberPlace();
    onLanguageChange(chosen);
  };

  return (
    <article className="lesson topic" ref={pageRef}>
      <a className="back-link" href={topicsHref}>
        ← All data structures
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {topic.title}
      </h1>
      <p className="topic__summary">
        {topic.summary} {topic.minutes} min.
      </p>
      <Contents
        sections={[
          { id: 'costs', title: 'What it costs' },
          ...topic.builds.map(({ id, title }) => ({ id, title: `Build it: ${title}` })),
          { id: 'language', title: `In ${name}` },
        ]}
      />
      <LanguageSwitch language={language} onChange={changeLanguage} />

      <ProseHtml html={overviewHtml} />

      <Section id="costs" title="What it costs">
        <p>
          <code>n</code> is how many items there are.
        </p>
        <CostTable topic={topic} />
      </Section>

      {builds.map(({ id, notesHtml, code, output }) => (
        <Section key={id} id={id} title={`Build it: ${buildTitle(id)}`}>
          <ProseHtml html={notesHtml} />
          <LanguageExample
            key={language}
            label={`${buildTitle(id)}, in ${name}`}
            language={language}
            code={code[language]}
            output={output}
            startRun={startRun}
          />
        </Section>
      ))}

      <Section id="language" title={`In ${name}`}>
        {languageNotes[language].map((part, index) =>
          part.kind === 'prose' ? (
            <ProseHtml key={`${language}-${index}`} html={part.html} />
          ) : (
            <LanguageExample
              key={`${language}-${index}`}
              label={`${name} example ${index}`}
              language={language}
              code={part.code}
              output={part.output}
              startRun={startRun}
            />
          ),
        )}
      </Section>

      <RelatedProblems ids={topic.problems} />
      {next && (
        <a className="button" href={topicHref(next.id, language)}>
          Next: {next.title} →
        </a>
      )}
    </article>
  );
}

const headingId = (section: string) => `topic-${section}`;

interface SectionLink {
  id: string;
  title: string;
}

function Section({ id, title, children }: SectionLink & { children: ReactNode }) {
  return (
    <section aria-labelledby={headingId(id)}>
      <h2 id={headingId(id)} tabIndex={-1}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Buttons instead of links, because the address after the # says which page is open. */
function Contents({ sections }: { sections: readonly SectionLink[] }) {
  const goTo = (id: string) => {
    const heading = document.getElementById(headingId(id));
    heading?.scrollIntoView();
    heading?.focus({ preventScroll: true });
  };
  return (
    <nav className="topic__contents" aria-label="On this page">
      <ul>
        {sections.map(({ id, title }) => (
          <li key={id}>
            <button type="button" className="text-button" onClick={() => goTo(id)}>
              {title}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function RelatedProblems({ ids }: { ids: readonly string[] }) {
  const related = problems.filter(({ id }) => ids.includes(id));
  if (related.length === 0) return null;
  return (
    <Section id="problems" title="Try it yourself">
      <ul>
        {related.map(({ id, title }) => (
          <li key={id}>
            <a href={problemHref(id)}>{title}</a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
