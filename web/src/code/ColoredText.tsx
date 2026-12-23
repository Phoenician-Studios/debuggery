import type { ColoredLine } from './coloredLine.ts';

/** One line of code in color. It's plain text on the page, so search and copy still work. */
export function ColoredText({ line }: { line: ColoredLine }) {
  return line.map(([text, className], index) =>
    className ? (
      <span key={index} className={className}>
        {text}
      </span>
    ) : (
      text
    ),
  );
}
