import { highlightCode } from '@lezer/highlight';
import { useMemo } from 'react';
import { languageSupport, type CodeLanguage } from './languages.ts';
import { syntaxColours } from './theme.ts';

interface CodeViewerProps {
  label: string;
  code: string;
  language: CodeLanguage;
}

interface Piece {
  text: string;
  className: string;
}

/**
 * Code to read, coloured like the editor. It's plain text on the page, so the browser's search
 * and a screen reader find every line. It can be focused, so a keyboard can scroll it.
 */
export function CodeViewer({ label, code, language }: CodeViewerProps) {
  const lines = useMemo(() => colouredLines(code, language), [code, language]);
  return (
    <pre className="code-viewer" role="group" aria-label={label} tabIndex={0}>
      <code>
        {lines.map((pieces, line) => (
          <span key={line} className="code-viewer__line">
            {pieces.map(({ text, className }, index) => (
              <span key={index} className={className || undefined}>
                {text}
              </span>
            ))}
            {'\n'}
          </span>
        ))}
      </code>
    </pre>
  );
}

function colouredLines(code: string, language: CodeLanguage): Piece[][] {
  const lines: Piece[][] = [[]];
  const tree = languageSupport(language).language.parser.parse(code);
  highlightCode(
    code,
    tree,
    syntaxColours,
    (text, className) => lines.at(-1)?.push({ text, className }),
    () => lines.push([]),
  );
  return lines;
}
