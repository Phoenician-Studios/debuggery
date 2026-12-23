import { useMemo } from 'react';
import { ColoredText } from '../code/ColoredText.tsx';
import { colorCode } from './colorCode.ts';
import type { CodeLanguage } from './languages.ts';

interface CodeViewerProps {
  label: string;
  code: string;
  language: CodeLanguage;
}

/**
 * Code to read, colored like the editor. It's plain text on the page, so the browser's search
 * and a screen reader find every line. It can be focused, so a keyboard can scroll it.
 */
export function CodeViewer({ label, code, language }: CodeViewerProps) {
  const lines = useMemo(() => colorCode(code.trimEnd(), language), [code, language]);
  return (
    <pre className="code-viewer" role="group" aria-label={label} tabIndex={0}>
      <code>
        {lines.map((line, index) => (
          <span key={index} className="code-viewer__line">
            <ColoredText line={line} />
            {'\n'}
          </span>
        ))}
      </code>
    </pre>
  );
}
