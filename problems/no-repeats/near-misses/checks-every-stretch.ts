export function longestWithoutRepeat(songs: readonly string[]): number {
  let longest = 0;
  for (let start = 0; start < songs.length; start += 1) {
    const stretch = new Set<string>();
    for (let end = start; end < songs.length; end += 1) {
      const song = songs[end];
      if (stretch.has(song)) break;
      stretch.add(song);
    }
    longest = Math.max(longest, stretch.size);
  }
  return longest;
}
