import type { FixOption } from '../levels/recording.ts';

/**
 * Level files list the correct fix first, which would give the answer away. This shuffles
 * the options in a way that depends only on the Level id, so everyone sees the same order
 * and it doesn't change between visits.
 */
export function shuffleFixes(fixes: readonly FixOption[], levelId: string): FixOption[] {
  const random = seededRandom(hashString(levelId));
  const shuffled = [...fixes];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j] as FixOption, shuffled[i] as FixOption];
  }
  return shuffled;
}

function hashString(text: string): number {
  let hash = 2166136261;
  for (const char of text) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** mulberry32: small, fast and good enough for ordering four buttons. */
function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
