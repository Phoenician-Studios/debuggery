import { topicsHref } from '../dsa/dsaRoute.ts';
import { lessonHref, problemsHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { lessonsIn } from './catalog.ts';
import { findTrack, trackIds, type TrackId } from './tracks.ts';

export function LessonsScreen() {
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
          {trackIds.map((id) => (
            <li key={id}>
              <button type="button" className="button button--quiet" onClick={() => goTo(id)}>
                {findTrack(id).name}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {trackIds.map((id) => (
        <TrackLessons key={id} track={id} />
      ))}
    </div>
  );
}

const headingId = (track: TrackId) => `lessons-${track}`;

/** A button instead of a link, because the address after the # says which page is open. */
function goTo(track: TrackId): void {
  const heading = document.getElementById(headingId(track));
  heading?.scrollIntoView();
  heading?.focus({ preventScroll: true });
}

function TrackLessons({ track }: { track: TrackId }) {
  const { name, about } = findTrack(track);
  return (
    <section aria-labelledby={headingId(track)}>
      <h2 id={headingId(track)} tabIndex={-1}>
        {name}
      </h2>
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
