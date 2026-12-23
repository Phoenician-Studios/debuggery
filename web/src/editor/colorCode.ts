import { highlightCode, tagHighlighter } from '@lezer/highlight';
import type { ColoredLine } from '../code/coloredLine.ts';
import { languageSupport, type CodeLanguage } from './languages.ts';
import { syntaxClasses } from './syntaxClasses.ts';

const highlighter = tagHighlighter(syntaxClasses);

/** Splits code into lines, and each line into pieces that share a color. */
export function colorCode(code: string, language: CodeLanguage): ColoredLine[] {
  const lines: ColoredLine[] = [[]];
  const tree = languageSupport(language).language.parser.parse(code);
  highlightCode(
    code,
    tree,
    highlighter,
    (text, className) => lines.at(-1)?.push([text, className]),
    () => lines.push([]),
  );
  return lines;
}
