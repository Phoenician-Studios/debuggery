import { relatedBy } from '../concepts/concepts.ts';
import { lessonHref, lessonsHref, problemHref } from '../practice/practiceRoute.ts';
import { ProseHtml } from '../practice/Prose.tsx';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { problems } from '../problems/catalog.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { lessons, type Lesson } from './catalog.ts';
import { Example } from './Example.tsx';

interface LessonScreenProps {
  lesson: Lesson;
  startRun?: StartRun | undefined;
}

export function LessonScreen({ lesson, startRun }: LessonScreenProps) {
  const headingRef = usePageHeading();
  const next = lessons[lessons.indexOf(lesson) + 1];
  const exampleNumber = (index: number) =>
    lesson.parts.slice(0, index + 1).filter((part) => part.kind === 'example').length;

  return (
    <article className="lesson">
      <a className="back-link" href={lessonsHref}>
        ← All lessons
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {lesson.title}
      </h1>
      <p className="practice-card__meta">{lesson.minutes} min</p>

      {lesson.parts.map((part, index) =>
        part.kind === 'prose' ? (
          <ProseHtml key={index} html={part.html} />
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

      <PracticeLinks lesson={lesson} />
      {next && (
        <a className="button" href={lessonHref(next.id)}>
          Next lesson: {next.title} →
        </a>
      )}
    </article>
  );
}

function PracticeLinks({ lesson }: { lesson: Lesson }) {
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
