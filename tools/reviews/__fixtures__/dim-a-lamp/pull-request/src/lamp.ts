export const brightest = 10;

/** Makes the lamp darker. */
export function dim(level: number, by: number): number {
  if (by < 0) return level;
  return level - by;
}
