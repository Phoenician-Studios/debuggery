import type { ReactNode } from 'react';
import type { ClearableStore } from '../storage/store.ts';
import { Contents } from '../contents/Contents.tsx';
import { sectionHeadingId } from '../contents/sections.ts';
import { ExplainItAnswer } from '../explain-it/ExplainItAnswer.tsx';
import { explainItTitle } from '../explain-it/explainItTitle.ts';
import { NextStep } from '../next-step/NextStep.tsx';
import { problemHref, topicHref, topicsHref } from '../addresses/hrefs.ts';
import { ProseHtml } from '../practice/ProseHtml.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { problems } from '../catalog/problems.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { StepPlayer } from '../steps/StepPlayer.tsx';
import { TrackNav } from '../track-nav/TrackNav.tsx';
import { topicPages } from '../track-nav/trackPages.ts';
import { topics } from '../catalog/topics.ts';
import { CostTable } from './CostTable.tsx';
import { drawings } from './drawings/drawings.ts';
import { GrowthChart, growthChartTitle } from './growth/GrowthChart.tsx';
import { LanguageExample } from '../lessons/LanguageExample.tsx';
import { findLanguage, type LanguageId } from '../languages/languages.ts';
import { LanguageSwitch } from '../language-switch/LanguageSwitch.tsx';
import { subjectOf } from '../subjects/topicSubjects.ts';
import type { TopicContent } from './topic.ts';
import type { TopicSpec } from '../catalog/topicSpec.ts';
import type { TopicKind } from '../subjects/topicSubjects.ts';
import { useKeepPlace } from '../contents/useKeepPlace.ts';
import { useLanguageChoice } from '../language-switch/useLanguageChoice.ts';

interface TopicScreenProps {
  topic: TopicSpec;
  content: TopicContent;
  /** The one the address names. Without it, the page opens in the one the reader chose last. */
  language: LanguageId | undefined;
  store: ClearableStore;
  startRun?: StartRun | undefined;
}

export default function TopicScreen({
  topic,
  content: { overviewHtml, builds, languageNotes, explainHtml },
  language: namedLanguage,
  store,
  startRun,
}: TopicScreenProps) {
  const subject = subjectOf(topic.kind);
  const headingRef = usePageHeading(subject.title);
  const [language, chooseLanguage] = useLanguageChoice(store, namedLanguage, (chosen) =>
    topicHref(topic, chosen),
  );
  const rememberPlace = useKeepPlace(language);
  const next = topics[topics.indexOf(topic) + 1];
  const { name, version } = findLanguage(language);
  const inLanguage = `In ${name} ${version}`;
  const buildsTitle = `${countWords[builds.length] ?? builds.length} ${buildsNoun[topic.kind]}`;
  const drawing = drawings[topic.id];
  const hasCosts = topic.costs.length > 0;
  const buildTitle = (id: string) => topic.builds.find((build) => build.id === id)?.title ?? id;

  const changeLanguage = (chosen: LanguageId) => {
    rememberPlace();
    chooseLanguage(chosen);
  };

  return (
    <article className="lesson topic">
      <a className="back-link" href={topicsHref(subject.id, language)}>
        ← {subject.title}
      </a>
      <TrackNav
        track={topicPages(subject, language)}
        currentId={topic.id}
        headingRef={headingRef}
        roomFrom="88rem"
      />
      <h1 ref={headingRef} tabIndex={-1}>
        {topic.title}
      </h1>
      <p className="topic__summary">
        {topic.summary} {topic.minutes} min.
      </p>
      <Contents
        sections={[
          ...(drawing ? [{ id: 'drawing', title: drawing.title }] : []),
          ...(topic.chart ? [{ id: 'chart', title: growthChartTitle }] : []),
          ...(hasCosts ? [{ id: 'costs', title: 'What it costs' }] : []),
          ...topic.builds,
          { id: 'language', title: inLanguage },
          ...(explainHtml ? [{ id: 'explain', title: explainItTitle }] : []),
        ]}
      />

      <ProseHtml html={overviewHtml} />

      {drawing && (
        <Section id="drawing" title={drawing.title}>
          <StepPlayer walkthrough={drawing} />
        </Section>
      )}

      {topic.chart && (
        <Section id="chart" title={growthChartTitle}>
          <GrowthChart />
        </Section>
      )}

      {hasCosts && (
        <Section id="costs" title="What it costs">
          <ul className="cost-letters">
            {topic.sizes.map(({ letter, meaning }) => (
              <li key={letter}>
                <code>{letter}</code> is {meaning}.
              </li>
            ))}
          </ul>
          <CostTable topic={topic} />
          <p>
            New to costs like these? <a href={readingCostsHref}>Start with Big O</a>.
          </p>
        </Section>
      )}

      <LanguageSwitch language={language} onChange={changeLanguage} />

      <Section id="builds" title={buildsTitle}>
        {builds.map(({ id, notesHtml, code, colored, output }) => (
          <Section key={id} id={id} title={buildTitle(id)} heading="h3">
            <ProseHtml html={notesHtml} />
            <LanguageExample
              key={language}
              label={`${buildTitle(id)}, in ${name}`}
              language={language}
              code={code[language]}
              colored={colored[language]}
              output={output}
              startRun={startRun}
            />
          </Section>
        ))}
      </Section>

      <Section id="language" title={inLanguage}>
        {languageNotes[language].map((part, index) =>
          part.kind === 'prose' ? (
            <ProseHtml key={`${language}-${index}`} html={part.html} />
          ) : (
            <LanguageExample
              key={`${language}-${index}`}
              label={`${name} example ${index}`}
              language={language}
              code={part.code}
              colored={part.colored}
              output={part.output}
              startRun={startRun}
            />
          ),
        )}
      </Section>

      <RelatedProblems ids={topic.problems} />

      {explainHtml && (
        <Section id="explain" title={explainItTitle}>
          <ExplainItAnswer page={{ source: 'topic', pageId: topic.id }} store={store}>
            <ProseHtml html={explainHtml} />
          </ExplainItAnswer>
        </Section>
      )}

      <NextStep
        store={store}
        currentId={`topic:${topic.id}`}
        inList={next && { label: `Next: ${next.title}`, href: topicHref(next, language) }}
        finished="That was the last one."
      />
    </article>
  );
}

const countWords: Readonly<Record<number, string>> = { 2: 'Two', 3: 'Three', 4: 'Four' };

const buildsNoun: Readonly<Record<TopicKind, string>> = {
  cost: 'examples',
  structure: 'ways to build it',
  algorithm: 'ways to write it',
};

const readingCostsHref = topicHref({ id: 'reading-big-o', kind: 'cost' });

interface SectionProps {
  id: string;
  title: string;
  heading?: 'h2' | 'h3';
  children: ReactNode;
}

function Section({ id, title, heading: Heading = 'h2', children }: SectionProps) {
  return (
    <section aria-labelledby={sectionHeadingId(id)}>
      <Heading id={sectionHeadingId(id)} tabIndex={-1}>
        {title}
      </Heading>
      {children}
    </section>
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
