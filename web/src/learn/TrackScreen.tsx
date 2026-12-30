import { useEffect } from 'react';
import { ticketSale } from '../catalog/blueprints.ts';
import {
  blueprintHref,
  interviewHref,
  learnHref,
  lessonHref,
  problemsHref,
  topicsHref,
  trackHref,
} from '../addresses/hrefs.ts';
import { findLanguage, type LanguageId } from '../languages/languages.ts';
import { newsFeedSummary } from '../catalog/interviews.ts';
import { keptPosition } from '../keptPosition.ts';
import { findLesson, lessonsIn } from '../catalog/lessons.ts';
import { languageOf } from '../catalog/inLanguage.ts';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import { readingProgress } from '../lesson-links/readLessons.ts';
import type { TrackId } from '../subjects/trackIds.ts';
import { findTrack } from '../subjects/tracks.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { DesignSteps } from '../system-design/DesignSteps.tsx';
import { depthNames } from '../subjects/depthNames.ts';
import { PageLinks } from './PageLinks.tsx';
import { topicGroups } from './topicLinks.ts';
import { byStage, readingTime, type StageLessons } from '../catalog/stages.ts';

interface TrackScreenProps {
  track: TrackId;
  /** The stage to open at, from the address. */
  stageId: string | undefined;
  readIds: readonly string[];
}

/** One subject's lessons in reading order, split into the stages it gets harder in. */
export function TrackScreen({ track, stageId, readIds }: TrackScreenProps) {
  const headingRef = usePageHeading();
  const { name, about, stages } = findTrack(track);
  const lessons = lessonsIn(track);
  const groups = byStage(lessons, stages);
  const language = languageOf(track);

  // Runs after the page has moved focus to its heading.
  useEffect(() => {
    if (stageId && keptPosition() === null) goToStage(stageId);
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
      <StageLinks track={track} groups={groups} readIds={readIds} />
      {track === 'system-design' && <DesignSteps />}
      {language && <LanguageTopics language={language} />}
      {groups.map((group) => (
        <StageSection key={group.stage.id} {...group} readIds={readIds} />
      ))}
      {track === 'system-design' && (
        <p>
          Ready to try it? <a href={blueprintHref(ticketSale.id)}>{ticketSale.title}</a>, and watch
          a busy evening hit your design. Or answer an open question in your own words, as in an
          interview: <a href={interviewHref(newsFeedSummary.id)}>{newsFeedSummary.title}</a>.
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

/** Every data structure and algorithm, in the language this track teaches. */
function LanguageTopics({ language }: { language: LanguageId }) {
  return (
    <section className="track__topics" aria-labelledby="track-topics">
      <h2 id="track-topics">
        <a href={topicsHref('dsa', language)}>
          Data structures and algorithms in {findLanguage(language).name}
        </a>
      </h2>
      <PageLinks groups={topicGroups(language)} />
    </section>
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
          const { readCount } = readingProgress(lessons, readIds);
          return (
            <li key={stage.id}>
              {/* The address may already be this stage's, and then only the click says to go. */}
              <a href={trackHref(track, stage.id)} onClick={() => goToStage(stage.id)}>
                <span className="stage-links__name">{stage.name}</span>
                <span className="stage-links__meta">
                  {depthNames[stage.depth]} · {lessons.length}{' '}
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
  return (
    <section aria-labelledby={headingId(stage.id)}>
      <h2 id={headingId(stage.id)} tabIndex={-1}>
        {stage.name}
      </h2>
      <p className="track__depth">{depthNames[stage.depth]}</p>
      <p>{stage.goal}</p>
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
