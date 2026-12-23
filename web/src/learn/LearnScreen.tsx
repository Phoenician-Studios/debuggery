import { lessonsIn } from '../lessons/catalog.ts';
import { readingProgress } from '../lessons/readLessons.ts';
import { findTrack, type TrackId } from '../lessons/tracks.ts';
import { trackHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { Constellation } from './Constellation.tsx';
import { shelves } from './shelves.ts';
import { readingTime } from './stages.ts';

/** Everything there is to read, one card for each subject. */
export function LearnScreen({ readIds }: { readIds: readonly string[] }) {
  const headingRef = usePageHeading();
  return (
    <div className="learn">
      <h1 ref={headingRef} tabIndex={-1}>
        Learn
      </h1>
      <p>Short lessons, each about one idea. Every example shows what it prints.</p>
      {shelves.map(({ name, tracks }) => (
        <section key={name}>
          <h2>{name}</h2>
          <ul className="learn__subjects">
            {tracks.map((id) => (
              <li key={id}>
                <SubjectCard id={id} readIds={readIds} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function SubjectCard({ id, readIds }: { id: TrackId; readIds: readonly string[] }) {
  const { name, about } = findTrack(id);
  const lessons = lessonsIn(id);
  const { readCount } = readingProgress(lessons, readIds);
  return (
    <a className="subject-card" href={trackHref(id)}>
      <Constellation name={id} lit={lessons.map((lesson) => readIds.includes(lesson.id))} />
      <span className="subject-card__name">{name}</span>
      <span>{about}</span>
      <span className="subject-card__meta">
        {lessons.length} lessons · {readingTime(lessons)}
        {readCount > 0 && ` · ${readCount} read`}
      </span>
    </a>
  );
}
