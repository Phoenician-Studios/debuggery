import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeText } from './CodeText.tsx';

interface CodeSnippetProps {
  code: string;
  /** The same lines in color. Without it, they're plain. */
  colored?: readonly ColoredLine[] | undefined;
}

/** A few lines of code without line numbers, such as a Fix option. */
export function CodeSnippet({ code, colored }: CodeSnippetProps) {
  return (
    <code>
      {code.split('\n').map((line, index) => (
        <CodeText key={index} text={line} colored={colored?.[index]} />
      ))}
    </code>
  );
}
