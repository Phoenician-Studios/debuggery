import type { ReactNode } from 'react';
import { CodeText } from '../code/CodeText.tsx';
import type { ColoredLine } from '../code/coloredLine.ts';
import { FileTab } from '../code/FileTab.tsx';
import type { Recording } from '../levels/recording.ts';
import { canBeCause } from './canBeCause.ts';
import { isSameLine, type LineRef, type RoundStage } from './line.ts';
import type { LineSelection } from './useLineSelection.ts';

interface CodeFileProps {
  file: Recording['files'][number];
  round: { stage: RoundStage; wrongLines: readonly LineRef[] };
  fault: LineRef;
  selection: LineSelection;
  /** A line to mark because the player points at something that belongs to it. */
  pointedLine?: LineRef | null;
  /** What goes just above a line, such as the values recorded there. */
  aboveLine?: (line: LineRef) => ReactNode;
}

/** The id of a line's element, so that what belongs to it can lead there. */
export const codeLineId = ({ file, line }: LineRef) =>
  `code-${file.replaceAll(/[^a-zA-Z0-9]+/g, '-')}-${line}`;

/**
 * One source file. While the player is hunting, every line that can be the cause is a button that
 * selects it. Lines already ruled out are marked, and once the bug is found its line turns green.
 */
export function CodeFile({
  file,
  round,
  fault,
  selection,
  pointedLine = null,
  aboveLine,
}: CodeFileProps) {
  const { path, lines, colored } = file;
  const isHunting = round.stage === 'find-the-line';

  return (
    <figure className="code-file">
      <figcaption>
        <FileTab name={path} />
      </figcaption>
      <ol className="code-file__lines">
        {lines.map((text, index) => {
          const ref: LineRef = { file: path, line: index + 1 };
          const isRuledOut = round.wrongLines.some((wrong) => isSameLine(wrong, ref));
          const isFound = !isHunting && isSameLine(ref, fault);
          const isSelected =
            isHunting && selection.selected !== null && isSameLine(ref, selection.selected);
          const isPointed = pointedLine !== null && isSameLine(ref, pointedLine);
          const lineClass = [
            'code-line',
            isRuledOut && 'code-line--ruled-out',
            isFound && 'code-line--found',
            isPointed && 'code-line--pointed',
            isSelected && 'code-line--selected',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <li key={ref.line} id={codeLineId(ref)} className="code-file__row">
              {aboveLine?.(ref)}
              <LineContent
                number={ref.line}
                text={text}
                colored={colored?.[index]}
                className={lineClass}
                verdict={isFound ? 'found' : isRuledOut ? 'ruled-out' : undefined}
                canSelect={isHunting && !isRuledOut && canBeCause(text)}
                isSelected={isSelected}
                onSelect={(button, isByKeyboard) =>
                  selection.toggle({ ...ref, isByKeyboard }, button)
                }
              />
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

/** What the marking on a line says to a screen reader. */
const spokenVerdicts = { found: 'The line you found: ', 'ruled-out': 'Ruled out: ' } as const;

interface LineContentProps {
  number: number;
  text: string;
  colored: ColoredLine | undefined;
  className: string;
  verdict: keyof typeof spokenVerdicts | undefined;
  canSelect: boolean;
  isSelected: boolean;
  onSelect: (button: HTMLButtonElement, isByKeyboard: boolean) => void;
}

function LineContent({
  number,
  text,
  colored,
  className,
  verdict,
  canSelect,
  isSelected,
  onSelect,
}: LineContentProps) {
  const content = (
    <>
      {verdict && <span className="visually-hidden">{spokenVerdicts[verdict]}</span>}
      <span
        className={`code-line__number${verdict === 'found' ? ' found-line-number' : ''}`}
        aria-hidden="true"
      >
        {number}
      </span>{' '}
      <code className="code-line__text">
        <CodeText text={text} colored={colored} />
      </code>
    </>
  );
  if (!canSelect) return <div className={className}>{content}</div>;
  return (
    <button
      type="button"
      className={`${className} code-line--selectable`}
      aria-label={`Line ${number}: ${text.trim()}`}
      aria-pressed={isSelected}
      // A click from the keyboard has no count.
      onClick={(event) => onSelect(event.currentTarget, event.detail === 0)}
    >
      {content}
    </button>
  );
}
