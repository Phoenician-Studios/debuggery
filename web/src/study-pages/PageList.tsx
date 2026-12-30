import type { StudyPage } from './studyPages.ts';
import { whenFollowed } from './whenFollowed.ts';
import './page-list.css';

export interface PageRow {
  page: StudyPage;
  /** In place of what somebody usually does on that page. */
  action?: string | undefined;
  /** The time it takes, which the row shows until the page is done. */
  time: string;
  isDone: boolean;
}

interface PageListProps {
  rows: readonly PageRow[];
  /** Somebody opens one of the pages, here or in another tab. */
  onFollow: () => void;
}

/** Pages to go through in order: what to do there, where it is, and how long it takes. */
export function PageList({ rows, onFollow }: PageListProps) {
  return (
    <ol className="page-list">
      {rows.map(({ page, action = page.action, time, isDone }) => (
        <li key={page.id} data-done={isDone}>
          <span className="page-list__action">{action}</span>
          <a href={page.href} {...whenFollowed(onFollow)}>
            {page.title}
          </a>
          <span className="page-list__note">{isDone ? 'Done' : time}</span>
        </li>
      ))}
    </ol>
  );
}
