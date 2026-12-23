import { z } from 'zod';

const sessionSchema = z.object({
  signInAvailable: z.boolean(),
  player: z.object({ username: z.string() }).nullable(),
});

export type Session = z.infer<typeof sessionSchema>;

/** What the game goes by when the API can't be reached: nobody is signed in, or can be. */
export const noSession: Session = { signInAvailable: false, player: null };

export async function fetchSession(): Promise<Session> {
  try {
    const response = await fetch('/api/session');
    return response.ok ? sessionSchema.parse(await response.json()) : noSession;
  } catch {
    return noSession;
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
