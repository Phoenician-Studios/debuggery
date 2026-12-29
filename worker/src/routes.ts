import { collectsCrashes } from '../../shared/crashSwitch.ts';
import { providers, signInPaths } from '../../shared/signIn.ts';
import {
  beginSignIn,
  deleteAccount,
  finishSignIn,
  showSession,
  signInProviders,
  signOut,
  signOutEverywhere,
} from './account.ts';
import { openAdmin, showTotals } from './admin.ts';
import { setHandled, showFeedback } from './adminFeedback.ts';
import { setTicketState, showTickets } from './adminSupportTickets.ts';
import { countCrash } from './crashes.ts';
import type { Env } from './env.ts';
import { receiveFeedback } from './feedback.ts';
import { health } from './health.ts';
import { countPlay } from './plays.ts';
import { changeProfile } from './profile.ts';
import { clearProgress, syncProgress } from './progress.ts';
import { receiveTicket } from './supportTickets.ts';

export type Handler = (request: Request, env: Env) => Promise<Response>;

interface Route {
  method: string;
  path: string;
  handle: Handler;
}

export const routes: Route[] = [
  { method: 'GET', path: '/api/health', handle: health },
  { method: 'GET', path: '/api/session', handle: showSession },
  ...providers.flatMap((name) => {
    const provider = signInProviders[name];
    return [
      { method: 'POST', path: signInPaths[name], handle: beginSignIn(provider) },
      { method: 'GET', path: provider.callbackPath, handle: finishSignIn(provider) },
    ];
  }),
  { method: 'POST', path: '/api/sign-out', handle: signOut },
  { method: 'POST', path: '/api/sign-out/everywhere', handle: signOutEverywhere },
  { method: 'POST', path: '/api/account/profile', handle: changeProfile },
  { method: 'POST', path: '/api/account/delete', handle: deleteAccount },
  { method: 'POST', path: '/api/progress', handle: syncProgress },
  { method: 'POST', path: '/api/progress/reset', handle: clearProgress },
  { method: 'POST', path: '/api/feedback', handle: receiveFeedback },
  { method: 'POST', path: '/api/support-tickets', handle: receiveTicket },
  { method: 'POST', path: '/api/plays', handle: countPlay },
  ...(collectsCrashes ? [{ method: 'POST', path: '/api/crashes', handle: countCrash }] : []),
  { method: 'GET', path: '/api/admin', handle: openAdmin },
  { method: 'GET', path: '/api/admin/totals', handle: showTotals },
  { method: 'GET', path: '/api/admin/feedback', handle: showFeedback },
  { method: 'POST', path: '/api/admin/feedback/handled', handle: setHandled },
  { method: 'GET', path: '/api/admin/support-tickets', handle: showTickets },
  { method: 'POST', path: '/api/admin/support-tickets/state', handle: setTicketState },
];

export type Match =
  | { kind: 'found'; route: Route }
  | { kind: 'wrong-method'; path: string; allowed: string[] }
  | { kind: 'unknown' };

export function matchRoute(method: string, path: string): Match {
  const onPath = routes.filter((route) => route.path === path);
  if (onPath.length === 0) return { kind: 'unknown' };

  const route = onPath.find((candidate) => candidate.method === method);
  if (route) return { kind: 'found', route };
  return { kind: 'wrong-method', path, allowed: onPath.map((candidate) => candidate.method) };
}
