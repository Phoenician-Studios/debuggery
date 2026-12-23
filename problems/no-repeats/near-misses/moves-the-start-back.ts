export function longestWithoutRepeat(songs: readonly string[]): number {
  const lastPlayed = new Map<string, number>();
  let start = 0;
  let longest = 0;
  for (const [index, song] of songs.entries()) {
    const previous = lastPlayed.get(song);
    if (previous !== undefined) start = previous + 1;
    lastPlayed.set(song, index);
    longest = Math.max(longest, index - start + 1);
  }
  return longest;
}
