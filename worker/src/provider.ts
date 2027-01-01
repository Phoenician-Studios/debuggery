import type { Provider } from '../../shared/signIn.ts';
import type { Env } from './env.ts';

export interface OAuthApp {
  clientId: string;
  clientSecret: string;
  callbackUrl: string;
}

/** Who a provider says is signing in. */
export type Identity =
  | { provider: 'github'; id: number; username: string }
  | { provider: 'google'; id: string; username: string };

/** Where the players table keeps the id that each provider gives an account. */
export const idColumns: Record<Provider, string> = { github: 'github_id', google: 'google_id' };

/** A company that can say who a player is, through OAuth 2.0. */
export interface SignInProvider {
  /** Each provider has its own, so an answer from one can't pass for an answer from another. */
  callbackPath: string;
  /** Missing until the site's secrets are set, and then this way of signing in is switched off. */
  credentials: (env: Env) => { clientId?: string | undefined; clientSecret?: string | undefined };
  /** Where the player approves the sign-in. */
  authorizeUrl: (app: OAuthApp, state: string, codeVerifier: string) => Promise<string>;
  /** Trades the provider's code for who the player is. The access token isn't kept. */
  fetchIdentity: (app: OAuthApp, code: string, codeVerifier: string) => Promise<Identity>;
}

/** How long a provider has to answer each request. */
export const providerTimeoutMs = 8000;
