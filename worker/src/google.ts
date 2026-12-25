import { z } from 'zod';
import {
  providerTimeoutMs,
  type Identity,
  type OAuthApp,
  type SignInProvider,
} from './provider.ts';
import { sha256 } from './tokens.ts';

const exchangeSchema = z.object({ access_token: z.string().min(1) });
/** Google promises the id and nothing else. The id is text, and too long for a number. */
const profileSchema = z.object({
  sub: z.string().min(1).max(255),
  given_name: z.string().optional(),
  name: z.string().optional(),
});

/** Asks for the basic profile and no email address, and lets the player pick between accounts. */
async function authorizeUrl(app: OAuthApp, state: string, codeVerifier: string): Promise<string> {
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: app.clientId,
    redirect_uri: app.callbackUrl,
    response_type: 'code',
    scope: 'openid profile',
    prompt: 'select_account',
    state,
    code_challenge: await sha256(codeVerifier),
    code_challenge_method: 'S256',
  }).toString();
  return url.toString();
}

async function fetchIdentity(app: OAuthApp, code: string, codeVerifier: string): Promise<Identity> {
  const exchange = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: app.clientId,
      client_secret: app.clientSecret,
      redirect_uri: app.callbackUrl,
      code,
      code_verifier: codeVerifier,
    }),
    signal: AbortSignal.timeout(providerTimeoutMs),
  });
  if (!exchange.ok) throw new Error(`Google's token exchange answered ${exchange.status}`);
  const { access_token } = exchangeSchema.parse(await exchange.json());

  const profile = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${access_token}` },
    signal: AbortSignal.timeout(providerTimeoutMs),
  });
  if (!profile.ok) throw new Error(`Google's profile request answered ${profile.status}`);
  const { sub, given_name, name } = profileSchema.parse(await profile.json());
  return { provider: 'google', id: sub, username: given_name || name || 'Google player' };
}

export const google: SignInProvider = {
  callbackPath: '/api/sign-in/google/callback',
  credentials: (env) => ({
    clientId: env.GOOGLE_CLIENT_ID,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
  }),
  authorizeUrl,
  fetchIdentity,
};
