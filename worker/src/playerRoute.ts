import { refusalReason } from '../../shared/adminAccounts.ts';
import { cookieNames, readCookie, setCookie } from './cookies.ts';
import type { Env } from './env.ts';
import { HandledError, refusal } from './handledError.ts';
import { limitAccount } from './limits.ts';
import { addRefusal } from './refusalStore.ts';
import type { Handler } from './routes.ts';
import { requireSameOrigin } from './sameOrigin.ts';
import { findSession, renewSession, sessionSeconds, type Player } from './sessions.ts';

type PlayerHandler = (request: Request, env: Env, player: Player) => Promise<Response>;

/** A route for signed-in players only, going by their session cookie alone. */
export function playerRoute(handle: PlayerHandler): Handler {
  return async (request, env) => {
    requireSameOrigin(request);
    const token = readCookie(request, cookieNames.session);
    const session = token ? await findSession(env.DB, token, new Date()) : null;
    if (!token || !session) {
      throw refusal(401, 'signed-out', 'The request had no live session');
    }
    try {
      await limitAccount(session.player.id, env.ACCOUNT_LIMIT);
      const response = await handle(request, env, session.player);
      if (session.isDueRenewal) await renew(env, token, response);
      return response;
    } catch (error) {
      await noteRefusal(env, session.player, error);
      throw error;
    }
  };
}

/** Keeps count of what we refuse an account, so that an admin can see who keeps trying. */
async function noteRefusal(env: Env, { id }: Player, error: unknown): Promise<void> {
  const reason = error instanceof HandledError ? refusalReason(error.code) : null;
  if (reason) await addRefusal(env.DB, id, reason, new Date());
}

/** Moves the session's expiry, and the cookie's with it so that neither runs out first. */
export async function renew(env: Env, token: string, response: Response): Promise<void> {
  if (await renewSession(env.DB, token, new Date())) {
    response.headers.append('Set-Cookie', setCookie(cookieNames.session, token, sessionSeconds));
  }
}
