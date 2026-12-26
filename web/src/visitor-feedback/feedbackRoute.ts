import { pageAt } from '../../../shared/sitePage.ts';
import { routeAt } from '../addresses/route.ts';

const formHref = '/#/feedback';

/** The feedback form's address, which carries the page someone is coming from. */
export function feedbackHref(fromAddress = ''): string {
  if (parseFeedbackRoute(fromAddress)) return fromAddress;
  return `${formHref}${pageAt(fromAddress) ?? ''}`;
}

/** Null when the address isn't the form's. A page that can't be one of ours is left out. */
export function parseFeedbackRoute(address: string): { page: string | null } | null {
  const route = routeAt(address);
  return route.screen === 'feedback' ? { page: route.page } : null;
}
