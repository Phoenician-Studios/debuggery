import type { Standing } from '../../shared/standing.ts';
import { cookieNames, readCookie, setCookie } from './cookies.ts';
import type { Env } from './env.ts';
import { refusal } from './handledError.ts';
import { limitAccount } from './limits.ts';
import { notingRefusals } from './notingRefusals.ts';
import type { Handler } from './routes.ts';
import { requireStanding } from './requireStanding.ts';
import { requireSameOrigin } from './sameOrigin.ts';
import { findSession, renewSession, sessionSeconds, type Session } from './sessions.ts';

type PlayerHandler = (request: Request, env: Env, session: Session) => Promise<Response>;

/**
 * A route for signed-in players only, going by their session cookie alone. Every route says which
 * accounts it's open to, so that nobody adds one that a blocked account can use by accident.
 */
export function playerRoute(openTo: readonly Standing[], handle: PlayerHandler): Handler {
  return async (request, env) => {
    requireSameOrigin(request);
    const token = readCookie(request, cookieNames.session);
    const session = token ? await findSession(env.DB, token, new Date()) : null;
    if (!token || !session) {
      throw refusal(401, 'signed-out', 'The request had no live session');
    }
    return notingRefusals(env, session.player.id, async () => {
      await limitAccount(session.player.id, env.ACCOUNT_LIMIT);
      requireStanding(session, openTo);
      const response = await handle(request, env, session);
      if (session.isDueRenewal) await renew(env, token, response);
      return response;
    });
  };
}

/** Moves the session's expiry, and the cookie's with it so that neither runs out first. */
export async function renew(env: Env, token: string, response: Response): Promise<void> {
  if (await renewSession(env.DB, token, new Date())) {
    response.headers.append('Set-Cookie', setCookie(cookieNames.session, token, sessionSeconds));
  }
}
