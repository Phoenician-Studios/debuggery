export function longestWithoutRepeat(songs: readonly string[]): number {
  const inWindow = new Set<string>();
  let start = 0;
  let longest = 0;

  for (const song of songs) {
    while (inWindow.has(song)) {
      inWindow.delete(songs[start]);
      start += 1;
    }
    inWindow.add(song);
    longest = Math.max(longest, inWindow.size);
  }
  return longest;
}
