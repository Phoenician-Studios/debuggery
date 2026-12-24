export interface TextPiece {
  text: string;
  isFact: boolean;
}

/** Amounts, times and counts, and whatever is quoted. A digit inside a name such as S3 isn't one. */
const fact = /(["“][^"”]+["”]|(?<![\w.-])\$?\d(?:[\d,.:/-]*\d)?%?(?![\w-]))/g;

/**
 * Splits a report into plain text and the facts in it. It goes by how they're written and knows
 * nothing about the bug, so what stands out is never a hint.
 */
export function splitFacts(report: string): TextPiece[] {
  return report
    .split(fact)
    .map((text, index) => ({ text, isFact: index % 2 === 1 }))
    .filter(({ text }) => text !== '');
}
