import { PathList } from '../paths/PathList.tsx';
import type { ClearableStore } from '../storage/store.ts';
import { lessons } from '../catalog/lessons.ts';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import { findTrack } from '../subjects/tracks.ts';
import { interviewPracticeHref, lessonHref, problemsHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { problems } from '../catalog/problems.ts';
import { loadSolved } from '../problem-notebook/notebook.ts';
import { tellOthers, useSaved } from '../storage/useSaved.ts';
import { CategoryPanel } from './CategoryPanel.tsx';
import { categories, searchedSubjects } from './categories.ts';
import { readChosenDepth, saveChosenDepth } from './chosenDepth.ts';
import type { Depth } from '../subjects/depth.ts';
import { DepthChoice } from './DepthChoice.tsx';
import { findPages } from './findPages.ts';
import { findProblems } from './findProblems.ts';
import { PageFinder } from './PageFinder.tsx';
import { useSearch } from './useSearch.ts';
import { whereYouStopped } from './whereYouStopped.ts';

interface LearnScreenProps {
  readIds: readonly string[];
  store: ClearableStore;
}

/** Everything there is to read: where to begin, a search, the Paths, and a panel per category. */
export function LearnScreen({ readIds, store }: LearnScreenProps) {
  const headingRef = usePageHeading();
  const [search, setSearch] = useSearch();
  const depth = useSaved(store, readChosenDepth);
  const next = whereYouStopped(readIds);
  const solvedIds = loadSolved(store);
  const solvedCount = problems.filter(({ id }) => solvedIds.includes(id)).length;
  const chooseDepth = (chosen: Depth | undefined) => {
    saveChosenDepth(store, chosen);
    tellOthers();
  };
  return (
    <div className="learn">
      <h1 ref={headingRef} tabIndex={-1}>
        Learn
      </h1>
      <p>
        Short lessons, each about one idea. Interview coming up?{' '}
        <a href={interviewPracticeHref}>Practice answering out loud</a>.
      </p>
      {next && <KeepReading lesson={next} />}
      {readIds.length === 0 && <FirstLesson />}
      <div className="learn__tools">
        <PageFinder
          search={search}
          onSearch={setSearch}
          found={findPages(search, searchedSubjects)}
          foundProblems={findProblems(search)}
        />
        <DepthChoice depth={depth} onChange={chooseDepth} />
      </div>
      <PathList store={store} />
      <div className="categories">
        {categories.map((category) => (
          <CategoryPanel key={category.id} category={category} depth={depth} readIds={readIds} />
        ))}
      </div>
      <ProblemsDoor solvedCount={solvedCount} />
    </div>
  );
}

/** Where to write what you've just read about. Problems have a section of their own. */
function ProblemsDoor({ solvedCount }: { solvedCount: number }) {
  return (
    <a className="learn__problems" href={problemsHref}>
      <strong>Write the code yourself</strong>
      <span>
        {problems.length} problems to solve in TypeScript or SQL, with tests that tell you how it
        went.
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
        Continue with {lesson.title}&nbsp;→
      </a>
    </p>
  );
}

/** For somebody who hasn't read anything. */
function FirstLesson() {
  const [first] = lessons;
  if (!first) return null;
  return (
    <p className="learn__next">
      <span>New to programming? Start at the beginning.</span>
      <a className="button" href={lessonHref(first.id)}>
        Start with {first.title}&nbsp;→
      </a>
    </p>
  );
}
