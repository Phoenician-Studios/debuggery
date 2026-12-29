import { adminFeedbackHref, adminHref, adminSupportHref } from '../addresses/hrefs.ts';

export type AdminPage = 'totals' | 'feedback' | 'support';

/** Moves between the pages of admin. */
export function AdminNav({ page }: { page: AdminPage }) {
  return (
    <nav className="view-switch" aria-label="Admin">
      <a href={adminHref} aria-current={page === 'totals' ? 'page' : undefined}>
        Totals
      </a>
      <a href={adminFeedbackHref} aria-current={page === 'feedback' ? 'page' : undefined}>
        Feedback
      </a>
      <a href={adminSupportHref} aria-current={page === 'support' ? 'page' : undefined}>
        Support
      </a>
    </nav>
  );
}
