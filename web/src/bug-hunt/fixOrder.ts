import type { FixOption } from '../levels/recording.ts';
import { hashString, seededRandom } from '../random.ts';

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
