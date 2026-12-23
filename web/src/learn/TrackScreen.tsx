import { findLesson, lessonsIn } from '../lessons/catalog.ts';
import type { LessonSpec } from '../lessons/lessonSpec.ts';
import { findTrack, type TrackId } from '../lessons/tracks.ts';
import { learnHref, lessonHref, problemsHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { byStage, readingTime, type StageLessons } from './stages.ts';

/** One subject's lessons in reading order, split into stages if it gets harder as it goes. */
export function TrackScreen({ track }: { track: TrackId }) {
  const headingRef = usePageHeading();
  const { name, about, stages } = findTrack(track);
  const lessons = lessonsIn(track);
  return (
    <div className="track">
      <a className="back-link" href={learnHref}>
        ← Learn
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {name}
      </h1>
      <p>{about}</p>
      <p className="track__meta">
        {lessons.length} lessons · {readingTime(lessons)}
      </p>
      {byStage(lessons, stages).map((group) => (
        <StageSection key={group.stage?.id ?? 'all'} {...group} />
      ))}
      {track === 'javascript' && (
        <p>
          The <a href={problemsHref}>problems</a> let you practice the same ideas.
        </p>
      )}
    </div>
  );
}

function StageSection({ stage, lessons }: StageLessons) {
  const list = (
    <ol className="track__lessons">
      {lessons.map((lesson) => (
        <li key={lesson.id}>
          <LessonLink lesson={lesson} />
        </li>
      ))}
    </ol>
  );
  if (!stage) return list;
  return (
    <section aria-labelledby={`stage-${stage.id}`}>
      <h2 id={`stage-${stage.id}`}>{stage.name}</h2>
      <p>{stage.goal}</p>
      {list}
    </section>
  );
}

function LessonLink({ lesson }: { lesson: LessonSpec }) {
  const earlier = lesson.buildsOn.map((id) => findLesson(id)?.title).filter(Boolean);
  return (
    <a className="lesson-link" href={lessonHref(lesson.id)}>
      <span className="lesson-link__title">{lesson.title}</span>
      <span>{lesson.summary}</span>
      <span className="lesson-link__meta">
        {lesson.minutes} min{earlier.length > 0 && ` · Uses ${earlier.join(' and ')}`}
      </span>
    </a>
  );
}
