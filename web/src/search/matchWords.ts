/** The words to look for, without the marks and capitals that people leave out. */
export function wordsIn(search: string): string[] {
  return plain(search).split(' ').filter(Boolean);
}

/**
 * How far down each word was found, added up, with the most telling text first. Infinity when one
 * of them isn't anywhere. A word can be the start of a longer one, so there are results while the
 * player is still typing.
 */
export function distanceTo(words: readonly string[], texts: readonly string[]): number {
  const places = texts.map(plain);
  return words
    .map((word) => Math.min(...places.map((text, depth) => depth + distanceIn(text, word))))
    .reduce((sum, distance) => sum + distance, 0);
}

/** 0 for a whole word, a half for the start of one, and infinity when it isn't there. */
function distanceIn(text: string, word: string): number {
  const padded = ` ${text} `;
  if (padded.includes(` ${word} `)) return 0;
  return padded.includes(` ${word}`) || padded.includes(` ${singular(word)}`) ? 0.5 : Infinity;
}

const singular = (word: string) => word.replace(/(?<=..[^ius])s$/, '');

/** Small letters and single spaces, without the marks that people leave out or type differently. */
function plain(text: string): string {
  return text
    .toLowerCase()
    .replaceAll('’', "'")
    .replace(/[@()",:;?!-]|\.(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
