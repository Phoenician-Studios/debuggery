import { feedbackPageSchema } from '../../../shared/feedback.ts';

const formHref = '#/feedback';

/** The feedback form's address, which carries the page someone is coming from. */
export function feedbackHref(fromHash = ''): string {
  if (parseFeedbackRoute(fromHash)) return fromHash;
  // A search or a filter in the address could hold something the person typed, so it stays behind.
  const page = fromHash.replace(/^#/, '').split('?')[0];
  return feedbackPageSchema.safeParse(page).success ? `${formHref}${page}` : formHref;
}

/** Null when the address isn't the form's. A page that can't be one of ours is left out. */
export function parseFeedbackRoute(hash: string): { page: string | null } | null {
  if (hash !== formHref && !hash.startsWith(`${formHref}/`)) return null;
  const { data } = feedbackPageSchema.safeParse(hash.slice(formHref.length));
  return { page: data ?? null };
}
