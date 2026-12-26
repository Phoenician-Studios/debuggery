/** Where a shared text leaves room for a language: an `in-language` block with the part's name. */
const place = /^```in-language\n(.+)\n```$/gm;

/** Each part of a language's text, by the name in its second-level heading. */
function partsOf(languageText: string): Map<string, string> {
  const [before = '', ...parts] = languageText.split(/^## /m);
  if (before.trim()) throw new Error(`This text comes before the first part: ${before.trim()}`);
  return new Map(
    parts.map((part) => {
      const [name = '', ...lines] = part.split('\n');
      return [name.trim(), lines.join('\n').trim()];
    }),
  );
}

/**
 * Fills a text that several lessons share with what one of them says about its language. Every place
 * needs a part and every part a place, so nothing can go missing without anybody noticing.
 */
export function textInLanguage(sharedText: string, languageText: string): string {
  const parts = partsOf(languageText);
  const filled = sharedText.replace(place, (_block, name: string) => {
    const part = parts.get(name);
    if (!part) throw new Error(`The part "${name}" is missing`);
    parts.delete(name);
    return part;
  });
  const [unused] = parts.keys();
  if (unused !== undefined) throw new Error(`The part "${unused}" has no place in the shared text`);
  return filled;
}
