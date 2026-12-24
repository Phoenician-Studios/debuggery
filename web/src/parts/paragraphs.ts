const sentenceEnd = /(?<=[.?!])\s+(?=[A-Z"“])/;
const sentencesEach = 2;

/**
 * Breaks a long explanation into short paragraphs, so it isn't one wall of text. Blank lines
 * in the text are the writer's own breaks, and then nothing else is split.
 */
export function paragraphsOf(text: string): string[] {
  const written = text.trim().split(/\n\s*\n/);
  if (written.length > 1) return written.map((paragraph) => paragraph.trim());

  const sentences = text.trim().split(sentenceEnd);
  // Nothing is gained by leaving the last sentence on its own.
  const count = Math.max(1, Math.floor(sentences.length / sentencesEach));
  return Array.from({ length: count }, (_, index) =>
    sentences
      .slice(index * sentencesEach, index === count - 1 ? undefined : (index + 1) * sentencesEach)
      .join(' '),
  );
}
