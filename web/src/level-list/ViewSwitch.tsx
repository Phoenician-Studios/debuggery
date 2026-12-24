import { viewHrefs, type BugHuntView } from './lastView.ts';

/** Moves between the galaxy and the list of every Level. */
export function ViewSwitch({ view }: { view: BugHuntView }) {
  return (
    <nav className="view-switch" aria-label="Show Bug Hunt as">
      <a href={viewHrefs.galaxy} aria-current={view === 'galaxy' ? 'page' : undefined}>
        Galaxy
      </a>
      <a href={viewHrefs.list} aria-current={view === 'list' ? 'page' : undefined}>
        List
      </a>
    </nav>
  );
}
