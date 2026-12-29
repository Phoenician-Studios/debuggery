import { useState } from 'react';
import { browserStore, type KeyValueStore } from '../storage/store.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import { lessonHref } from '../addresses/hrefs.ts';
import { findLesson } from '../catalog/lessons.ts';
import { loadRead } from './readLessons.ts';
import { findTrack } from '../subjects/tracks.ts';
import './lesson-links.css';

interface LessonLinksProps {
  lessonIds: readonly string[];
  /** Where read lessons are kept. The browser's storage unless a test says so. */
  store?: KeyValueStore;
}

/** The lessons that explain what was just solved. Nothing at all when no lesson does. */
export function LessonLinks({ lessonIds, store: givenStore }: LessonLinksProps) {
  const [readIds] = useState(() => loadRead(givenStore ?? browserStore()));
  const lessons = lessonIds.flatMap((id) => findLesson(id) ?? []);
  if (lessons.length === 0) return null;
  return (
    <>
      <PartHeading kind="task" level={3}>
        {lessons.length === 1 ? 'The lesson behind it' : 'The lessons behind it'}
      </PartHeading>
      <ul className="onward">
        {lessons.map(({ id, title, track, minutes }) => (
          <li key={id}>
            <a href={lessonHref(id)}>{title}</a>
            <span>
              {findTrack(track).name} · {minutes} min
              {readIds.includes(id) && ' · read'}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
