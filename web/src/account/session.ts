import { z } from 'zod/mini';

const playerSchema = z.object({
  id: z.number(),
  username: z.string(),
  /** Tells a new account from one the same player has deleted. */
  signedUpAt: z.string(),
});

const sessionSchema = z.object({
  signInAvailable: z.boolean(),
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

/** Resolves to whether the server deleted the account. */
export const deleteAccount = () => post('/api/account/delete');

async function post(path: string): Promise<boolean> {
  try {
    return (await fetch(path, { method: 'POST' })).ok;
  } catch {
    return false;
  }
}
