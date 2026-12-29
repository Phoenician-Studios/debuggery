import { pathHref } from '../addresses/hrefs.ts';
import type { ClearableStore } from '../storage/store.ts';
import type { StudyPage } from '../study-pages/studyPages.ts';
import { useDoneIds } from '../study-pages/useDoneIds.ts';
import { howFar, progressOn } from './pathProgress.ts';
import { paths, type Path } from './paths.ts';
import './paths.css';

const allPages = [...new Set(paths.flatMap(({ pages }) => pages))];

/** Every Path, for the Learn page. */
export function PathList({ store }: { store: ClearableStore }) {
  const doneIds = useDoneIds(store, allPages);
  return (
    <section className="path-list" aria-labelledby="paths-heading">
      <h2 id="paths-heading">Paths</h2>
      <p>
        Each path teaches one thing you do at work, with lessons from several subjects and something
        to solve in between.
      </p>
      <ul>
        {paths.map((path) => (
          <li key={path.id}>
            <PathLink path={path} isDone={({ id }) => doneIds.includes(id)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

interface PathLinkProps {
  path: Path;
  isDone: (page: Pick<StudyPage, 'id'>) => boolean;
}

function PathLink({ path, isDone }: PathLinkProps) {
  const progress = progressOn(path, isDone);
  return (
    <a className="path-link" href={pathHref(path.id)}>
      <span className="path-link__name">{path.name}</span>{' '}
      <span className="path-link__promise">{path.promise}</span>{' '}
      <span className="path-link__meta" data-started={progress.doneCount > 0}>
        {howFar(progress)}
      </span>
    </a>
  );
}
