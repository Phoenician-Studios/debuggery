import { useState } from 'react';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { lessons } from '../lessons/catalog.ts';
import { findTrack, type Depth } from '../lessons/tracks.ts';
import { lessonHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { Constellation } from './Constellation.tsx';
import { DepthChoice } from './DepthChoice.tsx';
import { depthName, readSavedDepth, saveDepth } from './depths.ts';
import { findPages } from './findPages.ts';
import { PageFinder } from './PageFinder.tsx';
import { shelves, type Subject, type SubjectPage } from './shelves.ts';
import { readingTime } from './stages.ts';
import { sortForDepth, startingPoint } from './startingPoint.ts';
import { useSearch } from './useSearch.ts';
import { whereYouStopped } from './whereYouStopped.ts';

const subjects = shelves.flatMap((shelf) => shelf.subjects);

interface LearnScreenProps {
  readIds: readonly string[];
  store: KeyValueStore;
}

/** Everything there is to read: where to begin, a search, and one card for each subject. */
export function LearnScreen({ readIds, store }: LearnScreenProps) {
  const headingRef = usePageHeading();
  const [search, setSearch] = useSearch();
  const [depth, setDepth] = useState(() => readSavedDepth(store));
  const chooseDepth = (chosen: Depth | undefined) => {
    setDepth(chosen);
    saveDepth(store, chosen);
  };
  return (
    <div className="learn">
      <h1 ref={headingRef} tabIndex={-1}>
        Learn
      </h1>
      <p>Short lessons, each about one idea. Every example shows what it prints.</p>
      <WhereToGo depth={depth} readIds={readIds} />
      <PageFinder search={search} onSearch={setSearch} found={findPages(search, subjects)} />
      <DepthChoice depth={depth} onChange={chooseDepth} />
      {shelves.map((shelf) => (
        <section key={shelf.name}>
          <h2>{shelf.name}</h2>
          <ul className="learn__subjects">
            {sortForDepth(shelf, depth).map((subject) => (
              <li key={subject.id}>
                <SubjectCard subject={subject} depth={depth} readIds={readIds} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

interface WhereToGoProps {
  depth: Depth | undefined;
  readIds: readonly string[];
}

/** The next lesson for somebody who has read some, or the very first one for a beginner. */
function WhereToGo({ depth, readIds }: WhereToGoProps) {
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
  const isPastTheBasics = depth === 'everyday' || depth === 'deep';
  if (readIds.length > 0 || isPastTheBasics || !first) return null;
  return (
    <p className="learn__next">
      <span>Not sure where to start? If you can write a loop and a function, you’re ready.</span>
      <a className="button" href={lessonHref(first.id)}>
        Start with {first.title} →
      </a>
    </p>
  );
}

interface SubjectCardProps {
  subject: Subject;
  depth: Depth | undefined;
  readIds: readonly string[];
}

/** Opens the subject, at the part the reader asked for when it has one. */
function SubjectCard({ subject, depth, readIds }: SubjectCardProps) {
  const { id, name, about, after, href, unit, pages } = subject;
  const start = depth && startingPoint(subject, depth, readIds);
  const shown = start?.pages ?? pages;
  // Only lessons can be marked as read so far.
  const isRead = (page: SubjectPage) => unit === 'lessons' && readIds.includes(page.id);
  const readCount = shown.filter(isRead).length;
  return (
    <a
      className={depth && !start ? 'subject-card subject-card--empty' : 'subject-card'}
      href={start?.first.listedAt ?? href}
    >
      <Constellation
        name={id}
        lit={pages.map(isRead)}
        dimmed={pages.map((page) => !shown.includes(page))}
      />
      <span className="subject-card__name">{name}</span>
      <span>{about}</span>
      {start && (
        <span className="subject-card__first">
          {readCount > 0 ? 'Next' : 'First'}: <strong>{start.first.title}</strong>
        </span>
      )}
      <span className="subject-card__meta">
        {depth && !start && `Nothing under ${depthName(depth)} yet · `}
        {shown.length} {unit} · {readingTime(shown)}
        {readCount > 0 && ` · ${readCount} read`}
        {after && ` · Builds on ${after}`}
      </span>
    </a>
  );
}
