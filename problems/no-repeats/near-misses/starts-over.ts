export function longestWithoutRepeat(songs: readonly string[]): number {
  let longest = 0;
  let current = new Set<string>();
  for (const song of songs) {
    if (current.has(song)) current = new Set();
    current.add(song);
    longest = Math.max(longest, current.size);
  }
  return longest;
}
