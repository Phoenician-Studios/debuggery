import { Fragment } from 'react';
import type { ColoredLine } from './coloredLine.ts';

/** One line of code in color. It's plain text on the page, so search and copy still work. */
export function ColoredText({ line }: { line: ColoredLine }) {
  return line.map(([text, className], index) =>
    className ? (
      <span key={index} className={className}>
        <BreakableCode text={text} />
      </span>
    ) : (
      <BreakableCode key={index} text={text} />
    ),
  );
}

/** A dot or an opening bracket, but not "...", "5.99" or "()". */
const breakAfter = /(?<=(?<!\.)\.(?![.\d])|\((?!\))|\[(?!\]))/;

/** Lets a line that's too long for the screen wrap before a name instead of inside it. */
function BreakableCode({ text }: { text: string }) {
  return text.split(breakAfter).map((part, index) => (
    <Fragment key={index}>
      {part}
      {breakAfter.test(part) && <wbr />}
    </Fragment>
  ));
}
