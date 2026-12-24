interface Statement {
  isDone: () => boolean;
  /** Whether it's stuck behind another connection's lock right now. */
  isStuck: () => Promise<boolean>;
  pause: () => Promise<unknown>;
}

/**
 * Waits for a statement to finish, or to be stuck, and says which. One look isn't enough: when
 * PostgreSQL ends a deadlock between two parts of the question, the one that may go on looks
 * stuck for a moment.
 */
export async function finishes({ isDone, isStuck, pause }: Statement): Promise<boolean> {
  let wasStuck = false;
  while (!isDone()) {
    const stuckNow = await isStuck();
    if (stuckNow && wasStuck && !isDone()) return false;
    wasStuck = stuckNow;
    await pause();
  }
  return true;
}
