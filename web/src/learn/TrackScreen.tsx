import { ticketSale } from '../blueprints/catalog.ts';
import { findLesson, lessonsIn } from '../lessons/catalog.ts';
import type { LessonSpec } from '../lessons/lessonSpec.ts';
import { readingProgress } from '../lessons/readLessons.ts';
import { findTrack, type TrackId } from '../lessons/tracks.ts';
import { blueprintHref, learnHref, lessonHref, problemsHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { byStage, readingTime, type StageLessons } from './stages.ts';

interface TrackScreenProps {
  track: TrackId;
  readIds: readonly string[];
}

/** One subject's lessons in reading order, split into stages if it gets harder as it goes. */
export function TrackScreen({ track, readIds }: TrackScreenProps) {
  const headingRef = usePageHeading();
  const { name, about, stages } = findTrack(track);
  const lessons = lessonsIn(track);
  const { readCount, next } = readingProgress(lessons, readIds);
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
        {readCount > 0 && ` · ${readCount} read`}
      </p>
      {next && (
        <a className="button" href={lessonHref(next.id)}>
          {readCount > 0 ? 'Continue' : 'Start'} with {next.title} →
        </a>
      )}
      {byStage(lessons, stages).map((group) => (
        <StageSection key={group.stage?.id ?? 'all'} {...group} readIds={readIds} />
      ))}
      {track === 'system-design' && (
        <p>
          Ready to try it? <a href={blueprintHref(ticketSale.id)}>{ticketSale.title}</a>, and watch
          a busy evening hit your design.
        </p>
      )}
      {track === 'javascript' && (
        <p>
          The <a href={problemsHref}>problems</a> let you practice the same ideas.
        </p>
      )}
    </div>
  );
}

type StageSectionProps = StageLessons & { readIds: readonly string[] };

function StageSection({ stage, lessons, readIds }: StageSectionProps) {
  const list = (
    <ol className="track__lessons">
      {lessons.map((lesson) => {
        const isRead = readIds.includes(lesson.id);
        return (
          <li key={lesson.id} className={isRead ? 'is-read' : undefined}>
            <LessonLink lesson={lesson} isRead={isRead} />
          </li>
        );
      })}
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

function LessonLink({ lesson, isRead }: { lesson: LessonSpec; isRead: boolean }) {
  const earlier = lesson.buildsOn.map((id) => findLesson(id)?.title).filter(Boolean);
  return (
    <a className="lesson-link" href={lessonHref(lesson.id)}>
      <span className="lesson-link__title">{lesson.title}</span>
      <span>{lesson.summary}</span>
      <span className="lesson-link__meta">
        {isRead && <span className="lesson-link__read">Read</span>}
        {isRead && ' · '}
        {lesson.minutes} min{earlier.length > 0 && ` · Uses ${earlier.join(' and ')}`}
      </span>
    </a>
  );
}
