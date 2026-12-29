import { useState, type ComponentType } from 'react';
import type { ClearableStore } from '../storage/store.ts';
import { Contents } from '../contents/Contents.tsx';
import { useKeepPlace } from '../contents/useKeepPlace.ts';
import { findLanguage, type LanguageId } from '../languages/languages.ts';
import { LanguageSwitch } from '../language-switch/LanguageSwitch.tsx';
import { saveLanguage } from '../languages/savedLanguage.ts';
import { useLanguageChoice } from '../language-switch/useLanguageChoice.ts';
import { ExperimentSlot } from '../experiments/ExperimentSlot.tsx';
import type { LoadedExperiments } from '../experiments/loadExperiments.ts';
import { ExplainItAnswer } from '../explain-it/ExplainItAnswer.tsx';
import { replaceAddress } from '../addresses/currentAddress.ts';
import { lessonHref, trackHref } from '../addresses/hrefs.ts';
import { ProseHtml } from '../practice/ProseHtml.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { StepPlayer } from '../steps/StepPlayer.tsx';
import { findDesignStep } from '../system-design/designSteps.ts';
import { findDrawing } from './drawings/drawings.ts';
import { explainItTitle } from '../explain-it/explainItTitle.ts';
import { languageOf, lessonIn } from '../catalog/inLanguage.ts';
import type { ExamplePart, LessonPart } from './lesson.ts';
import { LessonEnd } from './LessonEnd.tsx';
import { LessonExample } from './LessonExample.tsx';
import { LessonPractice } from './LessonPractice.tsx';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import { TrackNav } from '../track-nav/TrackNav.tsx';
import { lessonPages } from '../track-nav/trackPages.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { loadRead, markRead } from '../lesson-links/readLessons.ts';
import { findTrack } from '../subjects/tracks.ts';

interface LessonScreenProps {
  lesson: LessonSpec;
  parts: readonly LessonPart[];
  /** The lesson at the address. In another language, its text is still on its way. */
  chosen: LessonSpec;
  /** The lesson in a language that the reader chose, when its text didn't arrive. */
  missing: LessonSpec | undefined;
  /** The one the address names, for a lesson with its examples in every language. */
  language: LanguageId | undefined;
  store: ClearableStore;
  startRun?: StartRun | undefined;
  /** The ones that are here already. The rest download once the lesson is on the screen. */
  experiments?: LoadedExperiments | undefined;
}

/** With fewer sections than this, a list of them is no help. */
const fewestToList = 3;

const exampleKinds: readonly LessonPart['kind'][] = [
  'example',
  'example-in-every-language',
  'project',
  'change',
] satisfies ExamplePart['kind'][];

export function LessonScreen({
  lesson,
  parts,
  chosen,
  missing,
  language: namedLanguage,
  store,
  startRun,
  experiments = {},
}: LessonScreenProps) {
  const track = findTrack(lesson.track);
  // A lesson that's written once for each language, and then one where only the examples change.
  const ownLanguage = chosen.sharedText && languageOf(chosen.track);
  const [examplesIn, chooseExamples] = useLanguageChoice(store, namedLanguage, (to) =>
    lessonHref(lesson.id, to),
  );
  const rememberPlace = useKeepPlace(examplesIn);
  const headingRef = usePageHeading(track.name);
  const isTakenOver = useIsTakenOver();
  const [savedReadIds, setReadIds] = useState(() => loadRead(store));
  const readIds = isTakenOver ? savedReadIds : [];
  const sections = parts.flatMap((part) => (part.kind === 'prose' ? part.sections : []));
  const exampleNumber = (index: number) =>
    parts.slice(0, index + 1).filter(({ kind }) => exampleKinds.includes(kind)).length;
  // Each language has parts of its own, so nothing typed in one example ends up in another.
  const keyOf = (index: number) => `${lesson.id}-${index}`;

  function mark(isRead: boolean) {
    markRead(store, lesson.id, isRead);
    setReadIds(loadRead(store));
  }

  function changeLanguage(to: LanguageId) {
    saveLanguage(store, to);
    const inOther = lessonIn(lesson, to);
    // Replaces the address, so Back leaves the page instead of going through every language.
    if (inOther) replaceAddress(lessonHref(inOther.id));
  }

  function changeExamples(to: LanguageId) {
    rememberPlace();
    chooseExamples(to);
  }

  return (
    <article className="lesson">
      <a className="back-link" href={trackHref(lesson.track, lesson.stage)}>
        ← {track.name}
      </a>
      <TrackNav
        key={lesson.track}
        track={lessonPages(lesson.track)}
        currentId={lesson.id}
        readIds={readIds}
        headingRef={headingRef}
      />
      <h1 ref={headingRef} tabIndex={-1}>
        {lesson.title}
      </h1>
      <p className="practice-card__meta">
        {track.name} · {lesson.minutes} min
        {lesson.designStep !== undefined && (
          <>
            {' '}
            · Helps with step {lesson.designStep}, {findDesignStep(lesson.designStep).name}
          </>
        )}
      </p>

      {ownLanguage && (
        <LanguageSwitch
          language={ownLanguage}
          onChange={changeLanguage}
          notice={missing ? <NotLoadedNotice lesson={missing} /> : null}
        />
      )}
      {lesson.inEveryLanguage && <LanguageSwitch language={examplesIn} onChange={changeExamples} />}
      {lesson.inEveryLanguage && !track.runsInBrowser && (
        <p className="practice-card__meta">
          This code needs a database, so you can read it here and not run it.
        </p>
      )}
      {sections.length >= fewestToList && <Contents sections={sections} />}

      {parts.map((part, index) =>
        part.kind === 'prose' ? (
          part.sections.some(({ title }) => title === explainItTitle) ? (
            <ExplainItAnswer
              key={keyOf(index)}
              page={{ source: 'lesson', pageId: lesson.id }}
              store={store}
            >
              <ProseHtml html={part.html} />
            </ExplainItAnswer>
          ) : (
            <ProseHtml key={keyOf(index)} html={part.html} />
          )
        ) : part.kind === 'walkthrough' ? (
          <LessonDrawing key={keyOf(index)} name={part.name} />
        ) : part.kind === 'experiment' ? (
          <LessonExperiment key={keyOf(index)} name={part.name} ready={experiments[part.name]} />
        ) : (
          <LessonExample
            key={keyOf(index)}
            label={`Example ${exampleNumber(index)}`}
            part={part}
            language={examplesIn}
            runsInBrowser={track.runsInBrowser}
            startRun={startRun}
          />
        ),
      )}

      <LessonPractice lesson={lesson} store={store} />
      <LessonEnd lesson={lesson} store={store} readIds={readIds} onMark={mark} />
    </article>
  );
}

/** Links to the page, because after a release only a page that loads anew knows the file's new name. */
function NotLoadedNotice({ lesson: { id, track } }: { lesson: LessonSpec }) {
  const language = languageOf(track);
  const name = language ? findLanguage(language).name : findTrack(track).name;
  return (
    <>
      The {name} version didn’t load. Check your connection, or{' '}
      <a href={lessonHref(id)}>open its own page</a>.
    </>
  );
}

function LessonExperiment({
  name,
  ready: Ready,
}: {
  name: string;
  ready?: ComponentType | undefined;
}) {
  return Ready ? <Ready /> : <ExperimentSlot name={name} />;
}

function LessonDrawing({ name }: { name: string }) {
  const drawing = findDrawing(name);
  return (
    <figure className="lesson__drawing">
      <figcaption>{drawing.title}</figcaption>
      <StepPlayer walkthrough={drawing} />
    </figure>
  );
}
