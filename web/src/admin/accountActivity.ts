import type { AccountDetails } from '../../../shared/adminAccounts.ts';
import { sitePages, type ListedSection, type SitePage } from './sitePages.ts';

export interface ActivityRow extends SitePage {
  id: string;
  /** Null when it isn't known, because we only keep 90 days. */
  startedAt: string | null;
  solvedAt: string | null;
}

/** One row for each thing an account started or solved, in the order the events come in. */
export function accountActivity(
  activity: AccountDetails['activity'],
  sections?: readonly ListedSection[],
): ActivityRow[] {
  const pageOf = sitePages(sections);
  const rows = new Map<string, ActivityRow>();
  for (const { item, event, at } of activity) {
    const row = rows.get(item) ?? { id: item, ...pageOf(item), startedAt: null, solvedAt: null };
    rows.set(item, { ...row, [event === 'start' ? 'startedAt' : 'solvedAt']: at });
  }
  return [...rows.values()];
}
