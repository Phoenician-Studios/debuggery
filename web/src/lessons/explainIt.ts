import { marked, type Token, type Tokens } from 'marked';

/** The interview question at the end of a lesson. The text is Markdown. */
export interface ExplainIt {
  question: string;
  /** What a good answer covers. */
  points: readonly string[];
}

const heading = 'Explain it';
const question = /^Answer out loud before you open the points: \*\*(.+)\*\*$/;

const isHeading = (token: Token): token is Tokens.Heading => token.type === 'heading';
const isList = (token: Token): token is Tokens.List => token.type === 'list';

/**
 * Reads the "Explain it" section of a lesson, or gives null if there's none. Throws when the
 * section doesn't have a question followed by a list, so a mistake can't hide a question.
 */
export function explainIt(markdown: string): ExplainIt | null {
  const tokens = marked.lexer(markdown);
  const start = tokens.findIndex((token) => isHeading(token) && token.text === heading);
  if (start === -1) return null;

  const rest = tokens.slice(start + 1);
  const end = rest.findIndex(isHeading);
  const section = end === -1 ? rest : rest.slice(0, end);
  const asked = section
    .filter((token) => token.type === 'paragraph')
    .map((token) => question.exec(token.raw.trim())?.[1])
    .find((text) => text !== undefined);
  const points = section.find(isList)?.items.map((item) => item.text);
  if (!asked || !points) throw new Error(`"${heading}" needs a question and a list of points`);
  return { question: asked, points };
}
