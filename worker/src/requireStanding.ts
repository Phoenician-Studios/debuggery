import type { Standing } from '../../shared/standing.ts';
import { refusal } from './handledError.ts';
import type { Session } from './sessions.ts';

/** Turns an account down when an admin has limited or blocked it, and says which. */
export function requireStanding({ standing }: Session, allowed: readonly Standing[]): void {
  if (!allowed.includes(standing)) {
    throw refusal(403, standing, `The account is ${standing}`);
  }
}
