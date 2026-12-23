export function longestWithoutRepeat(songs: readonly string[]): number {
  return new Set(songs).size;
}
