import { lessons } from '../lessons/catalog.ts';
import { findTrack } from '../lessons/tracks.ts';
import { lessonHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { Constellation } from './Constellation.tsx';
import { findPages } from './findPages.ts';
import { PageFinder } from './PageFinder.tsx';
import { shelves, type Subject } from './shelves.ts';
import { readingTime } from './stages.ts';
import { useSearch } from './useSearch.ts';
import { whereYouStopped } from './whereYouStopped.ts';

const subjects = shelves.flatMap((shelf) => shelf.subjects);

/** Everything there is to read: where to begin, a search, and one card for each subject. */
export function LearnScreen({ readIds }: { readIds: readonly string[] }) {
  const headingRef = usePageHeading();
  const [search, setSearch] = useSearch();
  return (
    <div className="learn">
      <h1 ref={headingRef} tabIndex={-1}>
        Learn
      </h1>
      <p>Short lessons, each about one idea. Every example shows what it prints.</p>
      <WhereToGo readIds={readIds} />
      <PageFinder search={search} onSearch={setSearch} found={findPages(search, subjects)} />
      {shelves.map(({ name, subjects }) => (
        <section key={name}>
          <h2>{name}</h2>
          <ul className="learn__subjects">
            {subjects.map((subject) => (
              <li key={subject.id}>
                <SubjectCard subject={subject} readIds={readIds} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** The first lesson for somebody new, or the next one for somebody who has read some. */
function WhereToGo({ readIds }: { readIds: readonly string[] }) {
  const next = whereYouStopped(readIds);
  if (next) {
    return (
      <p className="learn__next">
        <span>You were reading {findTrack(next.track).name}.</span>
        <a className="button" href={lessonHref(next.id)}>
          Continue with {next.title} →
        </a>
      </p>
    );
  }
  const [first] = lessons;
  if (readIds.length > 0 || !first) return null;
  return (
    <p className="learn__next">
      <span>Not sure where to start? If you can write a loop and a function, you’re ready.</span>
      <a className="button" href={lessonHref(first.id)}>
        Start with {first.title} →
      </a>
    </p>
  );
}

function SubjectCard({ subject, readIds }: { subject: Subject; readIds: readonly string[] }) {
  const { id, name, about, href, unit, pages } = subject;
  // Only lessons can be marked as read so far.
  const isRead = pages.map((page) => unit === 'lessons' && readIds.includes(page.id));
  const readCount = isRead.filter(Boolean).length;
  return (
    <a className="subject-card" href={href}>
      <Constellation name={id} lit={isRead} />
      <span className="subject-card__name">{name}</span>
      <span>{about}</span>
      <span className="subject-card__meta">
        {pages.length} {unit} · {readingTime(pages)}
        {readCount > 0 && ` · ${readCount} read`}
      </span>
    </a>
  );
}
