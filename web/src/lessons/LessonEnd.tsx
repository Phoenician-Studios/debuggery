import { useState } from 'react';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { lessonHref } from '../practice/practiceRoute.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { lessonsIn } from './catalog.ts';
import type { LessonSpec } from './lessonSpec.ts';
import { loadRead, markRead } from './readLessons.ts';

/** The way on from a lesson. Going to the next one counts this one as read. */
export function LessonEnd({ lesson, store }: { lesson: LessonSpec; store: KeyValueStore }) {
  const isTakenOver = useIsTakenOver();
  const [wasRead, setIsRead] = useState(() => loadRead(store).includes(lesson.id));
  const isRead = isTakenOver && wasRead;
  const inTrack = lessonsIn(lesson.track);
  const next = inTrack[inTrack.indexOf(lesson) + 1];

  function mark(newIsRead: boolean) {
    markRead(store, lesson.id, newIsRead);
    setIsRead(newIsRead);
  }

  return (
    <div className="lesson__end">
      {next && (
        <a className="button" href={lessonHref(next.id)} onClick={() => mark(true)}>
          Next lesson: {next.title} →
        </a>
      )}
      <button
        type="button"
        className={next ? 'button button--quiet' : 'button'}
        // Does nothing until the app is running, so it only keeps its place until then.
        style={isTakenOver ? undefined : { visibility: 'hidden' }}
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
