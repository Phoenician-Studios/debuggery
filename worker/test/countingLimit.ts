/**
 * Lets this many calls through for each key, and never forgets one. The real limit starts again every
 * minute, so a test that fills it up fails when that minute ends halfway.
 */
export function countingLimit(most: number): RateLimit {
  const calls = new Map<string, number>();
  return {
    limit: async ({ key }) => {
      const count = (calls.get(key) ?? 0) + 1;
      calls.set(key, count);
      return { success: count <= most };
    },
  };
}
