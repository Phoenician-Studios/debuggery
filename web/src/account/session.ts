import { z } from 'zod';

const sessionSchema = z.object({
  signInAvailable: z.boolean(),
  player: z.object({ id: z.number(), username: z.string() }).nullable(),
});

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
export async function signOut(): Promise<boolean> {
  try {
    return (await fetch('/api/sign-out', { method: 'POST' })).ok;
  } catch {
    return false;
  }
}
