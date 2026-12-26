import { z } from 'zod/mini';
import { providers } from '../../../shared/signIn.ts';

const playerSchema = z.object({
  id: z.number(),
  username: z.string(),
  /** What they signed in with. */
  provider: z.enum(providers),
  /** Tells a new account from one the same player has deleted. */
  signedUpAt: z.string(),
});

const sessionSchema = z.object({
  /** What this site can sign people in with. Empty when it can't. */
  signInWith: z.array(z.enum(providers)),
  player: z.nullable(playerSchema),
});

export type Player = z.infer<typeof playerSchema>;
export type Session = z.infer<typeof sessionSchema>;

/** Null when the API can't be reached, which says nothing about who is signed in. */
export async function fetchSession(): Promise<Session | null> {
  try {
    const response = await fetch('/api/session');
    return response.ok ? sessionSchema.parse(await response.json()) : null;
  } catch {
    return null;
  }
}

/** Resolves to whether the server ended the session. */
export const signOut = () => post('/api/sign-out');

/** Resolves to whether the server ended the player's sessions in every browser. */
export const signOutEverywhere = () => post('/api/sign-out/everywhere');

/** Resolves to whether the server deleted the account. */
export const deleteAccount = () => post('/api/account/delete');

async function post(path: string): Promise<boolean> {
  try {
    return (await fetch(path, { method: 'POST' })).ok;
  } catch {
    return false;
  }
}
