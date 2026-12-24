import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { relatedBy } from '../concepts/concepts.ts';
import { ExperimentSlot } from '../experiments/ExperimentSlot.tsx';
import { problemHref, trackHref } from '../practice/practiceRoute.ts';
import { ProseHtml } from '../practice/ProseHtml.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { problems } from '../problems/catalog.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { StepPlayer } from '../steps/StepPlayer.tsx';
import { findDrawing } from './drawings/drawings.ts';
import { Example } from './Example.tsx';
import type { LessonPart } from './lesson.ts';
import { LessonEnd } from './LessonEnd.tsx';
import type { LessonSpec } from './lessonSpec.ts';
import { ReadOnlyExample } from './ReadOnlyExample.tsx';
import { findTrack } from './tracks.ts';

interface LessonScreenProps {
  lesson: LessonSpec;
  parts: readonly LessonPart[];
  store: KeyValueStore;
  startRun?: StartRun | undefined;
}

export function LessonScreen({ lesson, parts, store, startRun }: LessonScreenProps) {
  const track = findTrack(lesson.track);
  const headingRef = usePageHeading(track.name);
  const exampleNumber = (index: number) =>
    parts.slice(0, index + 1).filter((part) => part.kind === 'example').length;

  return (
    <article className="lesson">
      <a className="back-link" href={trackHref(lesson.track, lesson.stage)}>
        ← {track.name}
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {lesson.title}
      </h1>
      <p className="practice-card__meta">
        {track.name} · {lesson.minutes} min
      </p>

      {parts.map((part, index) =>
        part.kind === 'prose' ? (
          <ProseHtml key={index} html={part.html} />
        ) : part.kind === 'walkthrough' ? (
          <LessonDrawing key={index} name={part.name} />
        ) : part.kind === 'experiment' ? (
          <ExperimentSlot key={index} name={part.name} />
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

      {track.runsInBrowser && <PracticeLinks lesson={lesson} />}
      <LessonEnd lesson={lesson} store={store} />
    </article>
  );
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

function PracticeLinks({ lesson }: { lesson: LessonSpec }) {
  const related = relatedBy(lesson.concepts, problems);
  if (related.length === 0) return null;
  return (
    <section>
      <h2>Try it yourself</h2>
      <ul>
        {related.map(({ id, title }) => (
          <li key={id}>
            <a href={problemHref(id)}>{title}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
