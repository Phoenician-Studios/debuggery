import { relatedBy } from '../concepts/concepts.ts';
import { lessonHref, trackHref, problemHref } from '../practice/practiceRoute.ts';
import { ProseHtml } from '../practice/Prose.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { problems } from '../problems/catalog.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { lessonsIn } from './catalog.ts';
import { Example } from './Example.tsx';
import type { LessonPart } from './lesson.ts';
import type { LessonSpec } from './lessonSpec.ts';
import { ReadOnlyExample } from './ReadOnlyExample.tsx';
import { findTrack } from './tracks.ts';

interface LessonScreenProps {
  lesson: LessonSpec;
  parts: readonly LessonPart[];
  startRun?: StartRun | undefined;
}

export function LessonScreen({ lesson, parts, startRun }: LessonScreenProps) {
  const headingRef = usePageHeading();
  const track = findTrack(lesson.track);
  const inTrack = lessonsIn(lesson.track);
  const next = inTrack[inTrack.indexOf(lesson) + 1];
  const exampleNumber = (index: number) =>
    parts.slice(0, index + 1).filter((part) => part.kind === 'example').length;

  return (
    <article className="lesson">
      <a className="back-link" href={trackHref(lesson.track)}>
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
        ) : !track.runsInBrowser ? (
          <ReadOnlyExample
            key={index}
            label={`Example ${exampleNumber(index)}`}
            code={part.code}
            output={part.output}
            language={track.language}
          />
        ) : (
          <Example
            key={index}
            label={`Example ${exampleNumber(index)}`}
            code={part.code}
            output={part.output}
            startRun={startRun}
          />
        ),
      )}

      {track.runsInBrowser && <PracticeLinks lesson={lesson} />}
      {next && (
        <a className="button" href={lessonHref(next.id)}>
          Next lesson: {next.title} →
        </a>
      )}
    </article>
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
