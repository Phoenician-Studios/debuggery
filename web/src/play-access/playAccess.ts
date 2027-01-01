import type { Session } from '../account/session.ts';

/** Whether somebody can play here, or why not. */
export type PlayAccess = 'open' | 'sign-in' | 'blocked';

export type ClosedReason = Exclude<PlayAccess, 'open'>;

/**
 * Playing takes an account (ADR 0080). Whenever that can't be asked for fairly, the answer is yes:
 * the API hasn't answered or can't, or somebody is halfway through something.
 *
 * @param session Null until the API answers, and for as long as it can't be reached.
 * @param wasOpenHere It was settled that they could play at this address, and they haven't left it.
 */
export function playAccess(session: Session | null, wasOpenHere: boolean): PlayAccess {
  if (session?.player?.standing === 'blocked') return 'blocked';
  const isMissingAccount = session?.needsAccount && !session.player;
  return isMissingAccount && !wasOpenHere ? 'sign-in' : 'open';
}
