import { pageAt, sitePageSchema } from '../../../shared/sitePage.ts';

const formHref = '#/feedback';

/** The feedback form's address, which carries the page someone is coming from. */
export function feedbackHref(fromHash = ''): string {
  if (parseFeedbackRoute(fromHash)) return fromHash;
  return `${formHref}${pageAt(fromHash) ?? ''}`;
}

/** Null when the address isn't the form's. A page that can't be one of ours is left out. */
export function parseFeedbackRoute(hash: string): { page: string | null } | null {
  if (hash !== formHref && !hash.startsWith(`${formHref}/`)) return null;
  const { data } = sitePageSchema.safeParse(hash.slice(formHref.length));
  return { page: data ?? null };
}
