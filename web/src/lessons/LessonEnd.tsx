import type { ClearableStore } from '../storage/store.ts';
import { lessonHref } from '../addresses/hrefs.ts';
import { useSuggestion } from '../next-step/useSuggestion.ts';
import { WholePathLink } from '../next-step/WholePathLink.tsx';
import { useControlStyle } from '../useIsTakenOver.ts';
import { lessonAfter } from './lessonAfter.ts';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import { findTrack } from '../subjects/tracks.ts';

interface LessonEndProps {
  lesson: LessonSpec;
  store: ClearableStore;
  readIds: readonly string[];
  onMark: (isRead: boolean) => void;
}

/** The way on from a lesson. Going to the next one counts this one as read. */
export function LessonEnd({ lesson, store, readIds, onMark }: LessonEndProps) {
  const controlStyle = useControlStyle();
  const isRead = readIds.includes(lesson.id);
  const next = lessonAfter(lesson, readIds);
  const isLast = next?.track !== lesson.track;
  const suggestion = useSuggestion(
    store,
    `lesson:${lesson.id}`,
    next && {
      label: `Next ${isLast ? `in ${findTrack(next.track).name}` : 'lesson'}: ${next.title}`,
      href: lessonHref(next.id),
    },
  );

  return (
    <div className="lesson__end">
      {isLast && (
        <p className="lesson__last">That was the last lesson in {findTrack(lesson.track).name}.</p>
      )}
      {suggestion && (
        <a className="button" href={suggestion.href} onClick={() => onMark(true)}>
          {suggestion.label} →
        </a>
      )}
      <button
        type="button"
        className="button button--quiet"
        style={controlStyle}
        onClick={() => onMark(!isRead)}
      >
        {isRead ? 'Mark as unread' : 'Mark as read'}
      </button>
      <span role="status" className="lesson__read">
        {isRead && 'You’ve read this one.'}
      </span>
      <WholePathLink suggestion={suggestion} />
    </div>
  );
}
