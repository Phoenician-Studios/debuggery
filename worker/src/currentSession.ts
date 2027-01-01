import { cookieNames, readCookie } from './cookies.ts';
import type { Env } from './env.ts';
import { findSession, type Session } from './sessions.ts';

/** The live session that a request's cookie is for, if there is one. */
export async function findCurrentSession(request: Request, env: Env): Promise<Session | null> {
  const token = readCookie(request, cookieNames.session);
  return token ? findSession(env.DB, token, new Date()) : null;
}
