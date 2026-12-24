import { useState } from 'react';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { lessons } from '../lessons/catalog.ts';
import type { LessonSpec } from '../lessons/lessonSpec.ts';
import { findTrack } from '../lessons/tracks.ts';
import { lessonHref, problemsHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { problems } from '../problems/catalog.ts';
import { loadSolved } from '../problems/notebook.ts';
import { readChosenDepth, saveChosenDepth } from './chosenDepth.ts';
import { Constellation } from './Constellation.tsx';
import type { Depth } from './depth.ts';
import { DepthChoice } from './DepthChoice.tsx';
import { depthNames } from './depthNames.ts';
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
  const [depth, setDepth] = useState(() => readChosenDepth(store));
  const next = whereYouStopped(readIds);
  const solvedIds = loadSolved(store);
  const solvedCount = problems.filter(({ id }) => solvedIds.includes(id)).length;
  const chooseDepth = (chosen: Depth | undefined) => {
    setDepth(chosen);
    saveChosenDepth(store, chosen);
  };
  return (
    <div className="learn">
      <h1 ref={headingRef} tabIndex={-1}>
        Learn
      </h1>
      <p>Short lessons, each about one idea. Every example shows what it prints.</p>
      <ProblemsDoor solvedCount={solvedCount} />
      {next && <KeepReading lesson={next} />}
      <PageFinder search={search} onSearch={setSearch} found={findPages(search, subjects)} />
      <DepthChoice depth={depth} onChange={chooseDepth} />
      {readIds.length === 0 && (!depth || depth === 'basics') && <FirstLesson />}
      {shelves.map((shelf) => (
        <section key={shelf.name} className="shelf" style={{ '--shelf': shelf.color }}>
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

/** Problems are part of Learn, and easy to miss under that name. */
function ProblemsDoor({ solvedCount }: { solvedCount: number }) {
  return (
    <a className="learn__problems" href={problemsHref}>
      <strong>Write the code yourself</strong>
      <span>
        {problems.length} problems to solve in TypeScript, with tests that tell you how it went.
      </span>
      {solvedCount > 0 && (
        <span className="learn__problems-count">
          {solvedCount} of {problems.length} solved
        </span>
      )}
    </a>
  );
}

function KeepReading({ lesson }: { lesson: LessonSpec }) {
  return (
    <p className="learn__next">
      <span>You were reading {findTrack(lesson.track).name}.</span>
      <a className="button" href={lessonHref(lesson.id)}>
        Continue with {lesson.title} →
      </a>
    </p>
  );
}

/** For somebody who hasn't read anything. It's below the choice, which would move otherwise. */
function FirstLesson() {
  const [first] = lessons;
  if (!first) return null;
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
      href={start?.first.startHref ?? href}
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
        {depth && !start && `Nothing under ${depthNames[depth]} yet · `}
        {shown.length} {unit} · {readingTime(shown)}
        {readCount > 0 && ` · ${readCount} read`}
        {after && ` · Builds on ${after}`}
      </span>
    </a>
  );
}
