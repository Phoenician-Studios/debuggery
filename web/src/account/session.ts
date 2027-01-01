import { z } from 'zod/mini';
import type { Profile } from '../../../shared/profile.ts';
import { providers } from '../../../shared/signIn.ts';
import { standingSchema } from '../../../shared/standing.ts';

const playerSchema = z.object({
  id: z.number(),
  /** The username from GitHub or the first name from Google. */
  username: z.string(),
  /** Null until they choose one. */
  chosenName: z.nullable(z.string()),
  /** One of ours. It can be newer than this page, but its picture is on the site all the same. */
  avatar: z.string(),
  /** What they signed in with. */
  provider: z.enum(providers),
  /** Tells a new account from one the same player has deleted. */
  signedUpAt: z.string(),
  /** What an admin lets the account do. */
  standing: z._default(standingSchema, 'active'),
});

const sessionSchema = z.object({
  /** What this site can sign people in with. Empty when it can't. */
  signInWith: z.array(z.enum(providers)),
  /** Whether playing takes an account here. */
  needsAccount: z._default(z.boolean(), false),
  player: z.nullable(playerSchema),
});

export type Player = z.infer<typeof playerSchema>;
export type Session = z.infer<typeof sessionSchema>;

/** The name to show a player by. */
export const nameOf = ({ chosenName, username }: Player) => chosenName ?? username;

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

/** Saves the player's name and avatar. The session may turn out to have ended. */
export async function saveProfile(profile: Profile): Promise<'saved' | 'signed-out' | 'failed'> {
  const response = await send('/api/account/profile', profile);
  if (response?.ok) return 'saved';
  return response?.status === 401 ? 'signed-out' : 'failed';
}

async function post(path: string): Promise<boolean> {
  return (await send(path))?.ok ?? false;
}

/** Null when the API can't be reached. */
async function send(path: string, body?: object): Promise<Response | null> {
  try {
    return await fetch(path, { method: 'POST', ...(body && { body: JSON.stringify(body) }) });
  } catch {
    return null;
  }
}
