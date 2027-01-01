import { nameOf, type Session } from '../account/session.ts';

/**
 * What the page starts with. A session that's null means the API can't be reached, so it's anyone's
 * guess who is here.
 *
 * @param isNew Whoever is here hasn't started anything yet, as far as this browser knows.
 */
export function greetingFor(session: Session | null, isNew: boolean): string {
  const player = session?.player;
  if (player) return `${isNew ? 'Welcome' : 'Welcome back'}, ${nameOf(player)}.`;
  return isNew ? 'Nothing to continue yet.' : 'Pick up where you left off.';
}
