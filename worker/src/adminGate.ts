import { readAdminList } from './adminList.ts';
import { cookieNames, readCookie } from './cookies.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { requireSameOrigin } from './sameOrigin.ts';
import { findSession } from './sessions.ts';

export const adminPath = '/api/admin';

export const isAdminPath = (path: string) => path === adminPath || path.startsWith(`${adminPath}/`);

/** Turns everyone who isn't an admin away, with the answer that an unknown address gets. */
export async function requireAdmin(request: Request, env: Env): Promise<void> {
  const list = readAdminList(env.ADMINS);
  if ('problem' in list) throw notFound(list.problem);

  const token = readCookie(request, cookieNames.session);
  const session = token ? await findSession(env.DB, token, new Date()) : null;
  if (!session) throw notFound('The request had no live session');

  if (!list.accounts.includes(`${session.provider}:${session.accountId}`)) {
    throw notFound('The account isn’t on the list of admins');
  }

  // Browsers don't send where a GET came from, and a GET changes nothing. ADR 0053
  if (request.method !== 'GET') requireSameOrigin(request);
}

/** The reason only goes to the log. */
const notFound = (reason: string) => refusal(404, 'not-found', reason);
