import { returnAddressSchema } from '../../shared/returnAddress.ts';
import { providers, type Provider } from '../../shared/signIn.ts';
import { standings } from '../../shared/standing.ts';
import { clearCookie, cookieNames, readCookie, setCookie } from './cookies.ts';
import type { Env } from './env.ts';
import { github } from './github.ts';
import { google } from './google.ts';
import { HandledError } from './handledError.ts';
import { isAddressOver } from './limits.ts';
import { playerRoute, renew } from './playerRoute.ts';
import type { OAuthApp, SignInProvider } from './provider.ts';
import type { Handler } from './routes.ts';
import { requireSameOrigin } from './sameOrigin.ts';
import {
  deletePlayer,
  endAllSessions,
  endSession,
  findSession,
  sessionSeconds,
  startSession,
} from './sessions.ts';
import { restoreStanding, standingKey } from './standingStore.ts';
import { randomToken } from './tokens.ts';

export const signInProviders: Record<Provider, SignInProvider> = { github, google };
/** How long someone has to approve the sign-in. */
const signInSeconds = 10 * 60;

/** Who is signed in, if anyone, and what this site can sign people in with. */
export async function showSession(request: Request, env: Env): Promise<Response> {
  const token = readCookie(request, cookieNames.session);
  const session = token ? await findSession(env.DB, token, new Date()) : null;
  const signInWith = providers.filter((name) => oauthApp(signInProviders[name], request, env));
  const response = Response.json({
    signInWith,
    // Where nobody can get one, asking for it would only lock everyone out.
    needsAccount: env.PLAY_NEEDS_ACCOUNT === 'yes' && signInWith.length > 0,
    player: session && {
      id: session.player.id,
      username: session.player.username,
      ...session.profile,
      provider: session.provider,
      signedUpAt: session.signedUpAt,
      standing: session.standing,
    },
  });
  if (token && !session) {
    response.headers.append('Set-Cookie', clearCookie(cookieNames.session));
  } else if (token && session?.isDueRenewal) {
    await renew(env, token, response);
  }
  return response;
}

/** Sends the player to the provider, and remembers in a short-lived cookie that they asked to go. */
export function beginSignIn(provider: SignInProvider): Handler {
  return async (request, env) => {
    requireSameOrigin(request);
    const form = await request.formData().catch(() => null);
    const page = pageToReturnTo(form?.get('page'));
    await limitSignIns(request, env, page);
    const app = oauthApp(provider, request, env);
    if (!app) return backToSite(failedAt(page));

    const state = randomToken();
    const codeVerifier = randomToken();
    const response = redirect(await provider.authorizeUrl(app, state, codeVerifier));
    response.headers.append(
      'Set-Cookie',
      setCookie(cookieNames.signIn, [state, codeVerifier, page].join('.'), signInSeconds),
    );
    return response;
  };
}

/** Where the provider sends the player afterward, whether or not they approved. */
export function finishSignIn(provider: SignInProvider): Handler {
  return async (request, env) => {
    const params = new URL(request.url).searchParams;
    // The tokens have no periods, but the address can.
    const [state, codeVerifier, ...pageParts] =
      readCookie(request, cookieNames.signIn)?.split('.') ?? [];
    // The cookie can be edited by whoever holds it, so the address in it is checked again.
    const page = pageToReturnTo(pageParts.join('.'));
    await limitSignIns(request, env, page);
    const app = oauthApp(provider, request, env);

    // The state proves this browser started the sign-in, so nobody can be signed in by a planted link.
    if (!app || !state || !codeVerifier || params.get('state') !== state) {
      return backToSite(failedAt(page));
    }
    if (params.get('error') === 'access_denied') return backToSite(page);
    const code = params.get('code');
    if (!code) return backToSite(failedAt(page));

    try {
      const identity = await provider.fetchIdentity(app, code, codeVerifier);
      const token = await startSession(env.DB, identity, new Date());
      // Before the browser gets its cookie, so that deleting the account never lifts a limit.
      await restoreStanding(env.DB, identity, await standingKey(app.clientSecret, identity));
      const response = backToSite(pageAfterSignIn(page));
      response.headers.append('Set-Cookie', setCookie(cookieNames.session, token, sessionSeconds));
      return response;
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown';
      throw new HandledError(`Sign-in failed. ${reason}`, backToSite(failedAt(page)));
    }
  };
}

export async function signOut(request: Request, env: Env): Promise<Response> {
  requireSameOrigin(request);
  const token = readCookie(request, cookieNames.session);
  if (token) await endSession(env.DB, token);
  return signedOutResponse();
}

export const signOutEverywhere = playerRoute(standings, async (_request, env, { player }) => {
  await endAllSessions(env.DB, player.id);
  return signedOutResponse();
});

export const deleteAccount = playerRoute(standings, async (_request, env, session) => {
  const { player, provider, accountId: id } = session;
  const { clientSecret } = signInProviders[provider].credentials(env);
  // Without the secret, nobody can come back through this provider either.
  const key = clientSecret ? await standingKey(clientSecret, { provider, id }) : null;
  await deletePlayer(env.DB, player.id, key, new Date());
  return signedOutResponse();
});

/** Slows down an address that keeps signing in, before we ask the provider anything. */
async function limitSignIns(request: Request, env: Env, page: string): Promise<void> {
  if (await isAddressOver(request, env.SIGN_IN_LIMIT)) {
    throw new HandledError('One address signed in too often', backToSite(failedAt(page)));
  }
}

function signedOutResponse(): Response {
  return new Response(null, {
    status: 204,
    headers: { 'Set-Cookie': clearCookie(cookieNames.session) },
  });
}

function oauthApp(provider: SignInProvider, request: Request, env: Env): OAuthApp | null {
  const { clientId, clientSecret } = provider.credentials(env);
  if (!clientId || !clientSecret) return null;
  return {
    clientId,
    clientSecret,
    callbackUrl: new URL(provider.callbackPath, request.url).toString(),
  };
}

/** The page the player was on, or Progress when the address isn't one of ours. */
function pageToReturnTo(address: unknown): string {
  return returnAddressSchema.safeParse(address).data ?? '/#/progress';
}

/** The landing page is for visitors, so a player goes on to Continue. Every other page stays. */
function pageAfterSignIn(page: string): string {
  return page === '/' || page === '/#/' ? '/#/continue' : page;
}

/** The same page, with the site's own note that signing in didn't work. */
function failedAt(page: string): string {
  const [path, route] = page.split('#');
  return `${path}?sign-in=failed${route === undefined ? '' : `#${route}`}`;
}

/** Every way back from a provider spends the sign-in cookie, so an old answer can't be used again. */
function backToSite(address: string): Response {
  const response = redirect(address);
  response.headers.append('Set-Cookie', clearCookie(cookieNames.signIn));
  return response;
}

function redirect(location: string): Response {
  return new Response(null, { status: 303, headers: { Location: location } });
}
