import { useState, type ComponentType } from 'react';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { Contents } from '../contents/Contents.tsx';
import { ExperimentSlot } from '../experiments/ExperimentSlot.tsx';
import type { LoadedExperiments } from '../experiments/loadExperiments.ts';
import { ExplainItAnswer } from '../interview-practice/ExplainItAnswer.tsx';
import { trackHref } from '../addresses/hrefs.ts';
import { ProseHtml } from '../practice/ProseHtml.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { StepPlayer } from '../steps/StepPlayer.tsx';
import { findDesignStep } from '../system-design/designSteps.ts';
import { findDrawing } from './drawings/drawings.ts';
import { Example } from './Example.tsx';
import { explainItTitle } from './explainItTitle.ts';
import type { LessonPart } from './lesson.ts';
import { LessonEnd } from './LessonEnd.tsx';
import { LessonPractice } from './LessonPractice.tsx';
import type { LessonSpec } from './lessonSpec.ts';
import { ChangedExample, ProjectExample } from './ProjectExample.tsx';
import { ReadOnlyExample } from './ReadOnlyExample.tsx';
import { TrackNav } from '../track-nav/TrackNav.tsx';
import { lessonPages } from '../track-nav/trackPages.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { loadRead, markRead } from './readLessons.ts';
import { findTrack } from './tracks.ts';

interface LessonScreenProps {
  lesson: LessonSpec;
  parts: readonly LessonPart[];
  store: KeyValueStore;
  startRun?: StartRun | undefined;
  /** The ones that are here already. The rest download once the lesson is on the screen. */
  experiments?: LoadedExperiments;
}

/** With fewer sections than this, a list of them is no help. */
const fewestToList = 3;

const exampleKinds: readonly LessonPart['kind'][] = ['example', 'project', 'change'];

export function LessonScreen({
  lesson,
  parts,
  store,
  startRun,
  experiments = {},
}: LessonScreenProps) {
  const track = findTrack(lesson.track);
  const headingRef = usePageHeading(track.name);
  const isTakenOver = useIsTakenOver();
  const [savedReadIds, setReadIds] = useState(() => loadRead(store));
  const readIds = isTakenOver ? savedReadIds : [];
  const sections = parts.flatMap((part) => (part.kind === 'prose' ? part.sections : []));
  const exampleNumber = (index: number) =>
    parts.slice(0, index + 1).filter(({ kind }) => exampleKinds.includes(kind)).length;

  function mark(isRead: boolean) {
    markRead(store, lesson.id, isRead);
    setReadIds(loadRead(store));
  }

  return (
    <article className="lesson">
      <a className="back-link" href={trackHref(lesson.track, lesson.stage)}>
        ← {track.name}
      </a>
      <TrackNav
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

      {sections.length >= fewestToList && <Contents sections={sections} />}

      {parts.map((part, index) =>
        part.kind === 'prose' ? (
          part.sections.some(({ title }) => title === explainItTitle) ? (
            <ExplainItAnswer
              key={index}
              page={{ source: 'lesson', pageId: lesson.id }}
              store={store}
            >
              <ProseHtml html={part.html} />
            </ExplainItAnswer>
          ) : (
            <ProseHtml key={index} html={part.html} />
          )
        ) : part.kind === 'walkthrough' ? (
          <LessonDrawing key={index} name={part.name} />
        ) : part.kind === 'experiment' ? (
          <LessonExperiment key={index} name={part.name} ready={experiments[part.name]} />
        ) : part.kind === 'project' ? (
          <ProjectExample
            key={index}
            label={`Example ${exampleNumber(index)}`}
            files={part.files}
            output={part.output}
          />
        ) : part.kind === 'change' ? (
          <ChangedExample
            key={index}
            label={`Example ${exampleNumber(index)}`}
            diff={part.diff}
            output={part.output}
          />
        ) : !track.runsInBrowser ? (
          <ReadOnlyExample
            key={index}
            label={`Example ${exampleNumber(index)}`}
            colored={part.colored}
            output={part.output}
          />
        ) : (
          <Example
            key={index}
            label={`Example ${exampleNumber(index)}`}
            code={part.code}
            colored={part.colored}
            output={part.output}
            startRun={startRun}
          />
        ),
      )}

      <LessonPractice lesson={lesson} store={store} />
      <LessonEnd lesson={lesson} isRead={readIds.includes(lesson.id)} onMark={mark} />
    </article>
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
