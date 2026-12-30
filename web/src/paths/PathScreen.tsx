import { learnHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { ClearableStore } from '../storage/store.ts';
import { PageList } from '../study-pages/PageList.tsx';
import type { StudyPage } from '../study-pages/studyPages.ts';
import { useDoneIds } from '../study-pages/useDoneIds.ts';
import { whenFollowed } from '../study-pages/whenFollowed.ts';
import { saveCurrentPath } from './currentPath.ts';
import { howFar, progressOn } from './pathProgress.ts';
import type { Path } from './paths.ts';
import './paths.css';

/** What a Path is for, one button that goes on with it, and all of its pages. */
export function PathScreen({ path, store }: { path: Path; store: ClearableStore }) {
  const headingRef = usePageHeading('Learning path');
  const doneIds = useDoneIds(store, path.pages);
  const isDone = ({ id }: Pick<StudyPage, 'id'>) => doneIds.includes(id);
  const progress = progressOn(path, isDone);
  const { pages, doneCount, next } = progress;
  const follow = () => saveCurrentPath(store, path.id);
  return (
    <div className="path">
      <a className="back-link" href={learnHref}>
        ← Learn
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        {path.name}
      </h1>
      <p className="path__promise">{path.promise}</p>
      <p className="path__size">{howFar(progress)}</p>
      <p className="path__next">
        {next ? (
          <a className="button" href={next.href} {...whenFollowed(follow)}>
            {doneCount > 0 ? 'Continue' : 'Start'} with {next.title}&nbsp;→
          </a>
        ) : (
          <>
            You’ve done all of it. <a href={learnHref}>Choose another path</a>
          </>
        )}
      </p>
      <PageList
        rows={pages.map((page) => ({
          page,
          time: `${page.minutes} min`,
          isDone: isDone(page),
        }))}
        onFollow={follow}
      />
    </div>
  );
}
