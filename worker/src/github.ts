import { z } from 'zod';
import {
  providerTimeoutMs,
  type Identity,
  type OAuthApp,
  type SignInProvider,
} from './provider.ts';
import { sha256 } from './tokens.ts';

/** GitHub answers a failed exchange with status 200 and an error code. */
const exchangeSchema = z.union([
  z.object({ access_token: z.string().min(1) }),
  z.object({ error: z.string() }),
]);
const profileSchema = z.object({ id: z.number().int().positive(), login: z.string().min(1) });

/** Asks for no scope, which leaves public details only. */
async function authorizeUrl(app: OAuthApp, state: string, codeVerifier: string): Promise<string> {
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id: app.clientId,
    redirect_uri: app.callbackUrl,
    state,
    code_challenge: await sha256(codeVerifier),
    code_challenge_method: 'S256',
  }).toString();
  return url.toString();
}

async function fetchIdentity(app: OAuthApp, code: string, codeVerifier: string): Promise<Identity> {
  const exchange = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: app.clientId,
      client_secret: app.clientSecret,
      redirect_uri: app.callbackUrl,
      code,
      code_verifier: codeVerifier,
    }),
    signal: AbortSignal.timeout(providerTimeoutMs),
  });
  if (!exchange.ok) throw new Error(`GitHub's token exchange answered ${exchange.status}`);
  const token = exchangeSchema.parse(await exchange.json());
  if ('error' in token) throw new Error(`GitHub refused the code: ${token.error}`);

  const profile = await fetch('https://api.github.com/user', {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token.access_token}`,
      'User-Agent': 'debuggery',
    },
    signal: AbortSignal.timeout(providerTimeoutMs),
  });
  if (!profile.ok) throw new Error(`GitHub's profile request answered ${profile.status}`);
  const { id, login } = profileSchema.parse(await profile.json());
  return { provider: 'github', id, username: login };
}

export const github: SignInProvider = {
  callbackPath: '/api/sign-in/callback',
  credentials: (env) => ({
    clientId: env.GITHUB_CLIENT_ID,
    clientSecret: env.GITHUB_CLIENT_SECRET,
  }),
  authorizeUrl,
  fetchIdentity,
};
