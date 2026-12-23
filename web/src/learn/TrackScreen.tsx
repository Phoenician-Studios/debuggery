import { useEffect } from 'react';
import { findLesson, lessonsIn } from '../lessons/catalog.ts';
import type { LessonSpec } from '../lessons/lessonSpec.ts';
import { readingProgress } from '../lessons/readLessons.ts';
import { findTrack, type TrackId } from '../lessons/tracks.ts';
import { learnHref, lessonHref, problemsHref, trackHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { depthName } from './depths.ts';
import { byStage, readingTime, type StageLessons } from './stages.ts';

interface TrackScreenProps {
  track: TrackId;
  /** The stage to open at, from the address. */
  stageId: string | undefined;
  readIds: readonly string[];
}

/** One subject's lessons in reading order, split into stages if it gets harder as it goes. */
export function TrackScreen({ track, stageId, readIds }: TrackScreenProps) {
  const headingRef = usePageHeading();
  const { name, about, stages } = findTrack(track);
  const lessons = lessonsIn(track);
  const groups = byStage(lessons, stages);

  // Runs after the page has moved focus to its heading.
  useEffect(() => {
    if (stageId) goToStage(stageId);
  }, [stageId]);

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
      {groups.length > 1 && <StageLinks track={track} groups={groups} readIds={readIds} />}
      {groups.map((group) => (
        <StageSection key={group.stage?.id ?? 'all'} {...group} readIds={readIds} />
      ))}
      {track === 'javascript' && (
        <p>
          The <a href={problemsHref}>problems</a> let you practice the same ideas.
        </p>
      )}
    </div>
  );
}

const headingId = (stageId: string) => `stage-${stageId}`;

/** Moves to a stage's heading, so the keyboard and screen readers carry on from there. */
function goToStage(stageId: string): void {
  const heading = document.getElementById(headingId(stageId));
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView();
}

interface StageLinksProps {
  track: TrackId;
  groups: readonly StageLessons[];
  readIds: readonly string[];
}

/** What the track covers at a glance, with a way straight to each part. */
function StageLinks({ track, groups, readIds }: StageLinksProps) {
  return (
    <nav className="stage-links" aria-label="Stages">
      <ol>
        {groups.map(({ stage, lessons }) => {
          if (!stage) return null;
          const { readCount } = readingProgress(lessons, readIds);
          return (
            <li key={stage.id}>
              {/* The address may already be this stage's, and then only the click says to go. */}
              <a href={trackHref(track, stage.id)} onClick={() => goToStage(stage.id)}>
                <span className="stage-links__name">{stage.name}</span>
                <span className="stage-links__meta">
                  {depthName(stage.depth)} · {lessons.length}{' '}
                  {lessons.length === 1 ? 'lesson' : 'lessons'}
                  {readCount > 0 && ` · ${readCount} read`}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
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
    <section aria-labelledby={headingId(stage.id)}>
      <h2 id={headingId(stage.id)} tabIndex={-1}>
        {stage.name}
      </h2>
      <p className="track__depth">{depthName(stage.depth)}</p>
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
