import { useState } from 'react';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { lessonHref } from '../addresses/hrefs.ts';
import { useSuggestion } from '../next-step/useSuggestion.ts';
import { useControlStyle, useIsTakenOver } from '../useIsTakenOver.ts';
import { lessonAfter } from './lessonAfter.ts';
import type { LessonSpec } from './lessonSpec.ts';
import { loadRead, markRead } from './readLessons.ts';
import { findTrack } from './tracks.ts';

/** The way on from a lesson. Going to the next one counts this one as read. */
export function LessonEnd({ lesson, store }: { lesson: LessonSpec; store: ClearableStore }) {
  const isTakenOver = useIsTakenOver();
  const controlStyle = useControlStyle();
  const [wasRead, setIsRead] = useState(() => loadRead(store).includes(lesson.id));
  const isRead = isTakenOver && wasRead;
  const next = lessonAfter(lesson, isTakenOver ? loadRead(store) : []);
  const isLast = next?.track !== lesson.track;
  const suggestion = useSuggestion(
    store,
    `lesson:${lesson.id}`,
    next && {
      label: `Next ${isLast ? `in ${findTrack(next.track).name}` : 'lesson'}: ${next.title}`,
      href: lessonHref(next.id),
    },
  );

  function mark(newIsRead: boolean) {
    markRead(store, lesson.id, newIsRead);
    setIsRead(newIsRead);
  }

  return (
    <div className="lesson__end">
      {isLast && (
        <p className="lesson__last">That was the last lesson in {findTrack(lesson.track).name}.</p>
      )}
      {suggestion && (
        <a className="button" href={suggestion.href} onClick={() => mark(true)}>
          {suggestion.label} →
        </a>
      )}
      <button
        type="button"
        className="button button--quiet"
        style={controlStyle}
        onClick={() => mark(!isRead)}
      >
        {isRead ? 'Mark as unread' : 'Mark as read'}
      </button>
      <span role="status" className="lesson__read">
        {isRead && 'You’ve read this one.'}
      </span>
    </div>
  );
}
