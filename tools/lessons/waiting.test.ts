import { describe, expect, it } from 'vitest';
import { finishes } from './waiting.ts';

/** A statement that's stuck, or not, each time somebody looks, and done after the last look. */
function statement(looks: readonly boolean[]) {
  let seen = 0;
  return {
    isDone: () => seen >= looks.length,
    isStuck: async () => looks[seen++] ?? false,
    pause: async () => undefined,
  };
}

describe('finishes', () => {
  it('is true for a statement that is done, or gets done', async () => {
    expect(await finishes(statement([]))).toBe(true);
    expect(await finishes(statement([false, false]))).toBe(true);
  });

  it('is false for one that stays stuck', async () => {
    expect(await finishes(statement([false, true, true, true]))).toBe(false);
  });

  it('waits for one that only looks stuck while a deadlock ends', async () => {
    expect(await finishes(statement([false, true, false, false]))).toBe(true);
  });
});
