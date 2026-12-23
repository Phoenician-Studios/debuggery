import { topicsHref } from '../dsa/dsaRoute.ts';
import { lessonHref, lessonsHref, problemsHref, trackHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { lessonsIn } from './catalog.ts';
import { findTrack, trackIds, type TrackId } from './tracks.ts';

/** Every lesson, or only one track's when the address names it. */
export function LessonsScreen({ track }: { track?: TrackId | undefined }) {
  const headingRef = usePageHeading();
  return (
    <div className="practice-list">
      <h1 ref={headingRef} tabIndex={-1}>
        Lessons
      </h1>
      <p>
        Short reads, each about one idea. The JavaScript and TypeScript ones go with the{' '}
        <a href={problemsHref}>problems</a>. <a href={topicsHref}>Data structures</a> have pages of
        their own, in TypeScript, Java and Python.
      </p>
      <nav aria-label="Subjects">
        <ul className="lesson-tracks">
          <li>
            <a
              className="button button--quiet"
              href={lessonsHref}
              aria-current={track ? undefined : 'page'}
            >
              All
            </a>
          </li>
          {trackIds.map((id) => (
            <li key={id}>
              <a
                className="button button--quiet"
                href={trackHref(id)}
                aria-current={id === track ? 'page' : undefined}
              >
                {findTrack(id).name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {(track ? [track] : trackIds).map((id) => (
        <TrackLessons key={id} track={id} />
      ))}
    </div>
  );
}

const headingId = (track: TrackId) => `lessons-${track}`;

function TrackLessons({ track }: { track: TrackId }) {
  const { name, about } = findTrack(track);
  return (
    <section aria-labelledby={headingId(track)}>
      <h2 id={headingId(track)}>{name}</h2>
      <p>{about}</p>
      <ol className="practice-list__items">
        {lessonsIn(track).map(({ id, title, summary, minutes }) => (
          <li key={id}>
            <a className="practice-card" href={lessonHref(id)}>
              <span className="practice-card__title">{title}</span>
              <span>{summary}</span>
              <span className="practice-card__meta">{minutes} min</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
