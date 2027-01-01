import { refusalReason } from '../../shared/adminAccounts.ts';
import type { Env } from './env.ts';
import { HandledError } from './handledError.ts';
import { addRefusal } from './refusalStore.ts';

/**
 * Does something for an account, and keeps count of what we refuse it, so that an admin can see who
 * keeps trying.
 */
export async function notingRefusals<T>(
  env: Env,
  playerId: number,
  work: () => Promise<T>,
): Promise<T> {
  try {
    return await work();
  } catch (error) {
    const reason = error instanceof HandledError ? refusalReason(error.code) : null;
    if (reason) await addRefusal(env.DB, playerId, reason, new Date());
    throw error;
  }
}
