import { nameOf, type Player } from '../account/session.ts';

/** What the page is called, in the browser's tab and for anybody it can't greet by name. */
export const pageName = 'Continue';

/** @param isNew Whoever is here hasn't started anything yet, as far as this browser knows. */
export function greetingFor(player: Player | null | undefined, isNew: boolean): string {
  if (!player) return pageName;
  return `${isNew ? 'Welcome' : 'Welcome back'}, ${nameOf(player)}.`;
}
