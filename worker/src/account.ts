import { lessonPageSchema } from '../../shared/lessonPage.ts';
import { clearCookie, cookieNames, readCookie, setCookie } from './cookies.ts';
import type { Env } from './env.ts';
import { authorizeUrl, fetchPlayer, type OAuthApp } from './github.ts';
import { HandledError } from './handledError.ts';
import { playerRoute, renew } from './playerRoute.ts';
import { requireSameOrigin } from './sameOrigin.ts';
import { deletePlayer, endSession, findSession, sessionSeconds, startSession } from './sessions.ts';
import { randomToken } from './tokens.ts';

export const callbackPath = '/api/sign-in/callback';
/** How long someone has to approve the sign-in on GitHub. */
const signInSeconds = 10 * 60;

/** Who is signed in, if anyone, and whether this site can sign people in at all. */
export async function showSession(request: Request, env: Env): Promise<Response> {
  const token = readCookie(request, cookieNames.session);
  const session = token ? await findSession(env.DB, token, new Date()) : null;
  const response = Response.json({
    signInAvailable: oauthApp(request, env) !== null,
    player: session && {
      id: session.player.githubId,
      username: session.player.username,
      signedUpAt: session.signedUpAt,
    },
  });
  if (token && !session) {
    response.headers.append('Set-Cookie', clearCookie(cookieNames.session));
  } else if (token && session?.isDueRenewal) {
    await renew(env, token, response);
  }
  return response;
}

/** Sends the player to GitHub, and remembers in a short-lived cookie that they asked to go. */
export async function beginSignIn(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  const app = oauthApp(request, env);
  if (!app) return backToSite('failed');

  const form = await request.formData().catch(() => null);
  const { data: lessonPage = '' } = lessonPageSchema.safeParse(form?.get('page'));
  const state = randomToken();
  const codeVerifier = randomToken();
  const response = redirect(await authorizeUrl(app, state, codeVerifier));
  response.headers.append(
    'Set-Cookie',
    setCookie(cookieNames.signIn, [state, codeVerifier, lessonPage].join('.'), signInSeconds),
  );
  return response;
}

/** Where GitHub sends the player afterwards, whether or not they approved. */
export async function finishSignIn(request: Request, env: Env): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const [state, codeVerifier, lessonPage] =
    readCookie(request, cookieNames.signIn)?.split('.') ?? [];
  const app = oauthApp(request, env);

  // The state proves this browser started the sign-in, so nobody can be signed in by a planted link.
  if (!app || !state || !codeVerifier || params.get('state') !== state) {
    return backToSite('failed');
  }
  if (params.get('error') === 'access_denied') return backToSite('cancelled');
  const code = params.get('code');
  if (!code) return backToSite('failed');

  try {
    const player = await fetchPlayer(app, code, codeVerifier);
    const token = await startSession(env.DB, player, new Date());
    // The cookie can be edited by whoever holds it, so the address in it is checked again.
    const response = backToSite('done', lessonPageSchema.safeParse(lessonPage).data);
    response.headers.append('Set-Cookie', setCookie(cookieNames.session, token, sessionSeconds));
    return response;
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'unknown';
    throw new HandledError(`Sign-in failed. ${reason}`, backToSite('failed'));
  }
}

export async function signOut(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  const token = readCookie(request, cookieNames.session);
  if (token) await endSession(env.DB, token);
  return new Response(null, {
    status: 204,
    headers: { 'Set-Cookie': clearCookie(cookieNames.session) },
  });
}

export const deleteAccount = playerRoute(async (_request, env, player) => {
  await deletePlayer(env.DB, player.githubId);
  return new Response(null, {
    status: 204,
    headers: { 'Set-Cookie': clearCookie(cookieNames.session) },
  });
});

function oauthApp(request: Request, env: Env): OAuthApp | null {
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) return null;
  return {
    clientId: env.GITHUB_CLIENT_ID,
    clientSecret: env.GITHUB_CLIENT_SECRET,
    callbackUrl: new URL(callbackPath, request.url).toString(),
  };
}

/** The page with the player's account, which also says why signing in didn't work. */
const progressPage = '/#/progress';

/** Every way back from GitHub spends the sign-in cookie, so an old answer can't be used again. */
function backToSite(outcome: 'done' | 'cancelled' | 'failed', page = progressPage): Response {
  const response = redirect(
    outcome === 'done' ? page : `/?sign-in=${outcome}${progressPage.slice(1)}`,
  );
  response.headers.append('Set-Cookie', clearCookie(cookieNames.signIn));
  return response;
}

function redirect(location: string): Response {
  return new Response(null, { status: 303, headers: { Location: location } });
}
