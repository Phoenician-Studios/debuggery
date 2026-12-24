export const complexityTitle = 'Time and space complexity';

const heading = `### ${complexityTitle}`;

/**
 * Takes the question about time and space complexity off the end of an approach, so a page can ask
 * it on its own. It's undefined for a Problem that doesn't have one.
 */
export function splitApproach(approach: string): { approach: string; complexity?: string } {
  const start = approach.indexOf(heading);
  if (start === -1) return { approach };
  return {
    approach: approach.slice(0, start).trimEnd(),
    complexity: approach.slice(start + heading.length).trimStart(),
  };
}
