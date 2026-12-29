import { useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { CodeText } from '../code/CodeText.tsx';
import type { LineSelection } from '../line-hunt/useLineSelection.ts';
import { FileTab } from '../code/FileTab.tsx';
import type { ColoredLine } from '../code/coloredLine.ts';
import '../code/diff.css';
import { useControlStyle } from '../useIsTakenOver.ts';
import { foldUnchanged, readRows, type DiffRow } from './diffRows.ts';
import { lineElementId } from './places.ts';
import type { ReviewFile } from '../catalog/reviewRecording.ts';

interface DiffFileProps {
  file: ReviewFile;
  /** Lets the player pick a line to comment on. Null once the review is sent. */
  selection: LineSelection | null;
  /** Lines that have something under them, which are never folded away. */
  commentedLines: readonly number[];
  /** What to show under a line: comments, answers or the form for a new comment. */
  below: (line: number) => ReactNode;
}

const signs = { same: ' ', added: '+', removed: '−' } as const;
const spokenKinds = { same: 'Line', added: 'Added line', removed: 'Removed line' } as const;

/** One file of a pull request, with its long unchanged stretches folded away. */
export function DiffFile({ file, selection, commentedLines, below }: DiffFileProps) {
  const { path, lines, colored } = file;
  const controlStyle = useControlStyle();
  const rows = useMemo(() => readRows(lines), [lines]);
  const [unfolded, setUnfolded] = useState<readonly number[]>([]);
  const endRef = useRef<HTMLParagraphElement>(null);
  const stretches = foldUnchanged(rows, commentedLines);

  /** Shows the lines and moves focus to the first, because the button is gone. */
  function unfold(newLines: readonly number[]) {
    flushSync(() => setUnfolded([...unfolded, ...newLines]));
    const [line] = newLines;
    if (line) document.getElementById(lineElementId({ file: path, line }))?.focus();
  }

  return (
    <figure className="code-file">
      <figcaption>
        <FileTab name={path} />
        {selection && (
          // Every line is a button, so getting past a file takes as many tabs as it has lines.
          <button type="button" className="skip-file" onClick={() => endRef.current?.focus()}>
            Skip this file
          </button>
        )}
      </figcaption>
      <ol className="code-file__lines">
        {/* One flat list, so that a line stays the same element when the folds around it change. */}
        {stretches.flatMap(({ rows: stretch, isFolded }) => {
          const inside = stretch.map(({ line }) => line);
          const [first = 0] = inside;
          if (isFolded && !unfolded.some((line) => inside.includes(line))) {
            return (
              <li key={`fold-${first}`}>
                <button
                  type="button"
                  className="review-fold"
                  style={controlStyle}
                  onClick={() => unfold(inside)}
                >
                  Show {stretch.length} unchanged lines
                </button>
              </li>
            );
          }
          return stretch.map((row) => (
            <li
              key={row.line}
              id={lineElementId({ file: path, line: row.line })}
              className="review-row"
              tabIndex={-1}
            >
              <Row path={path} row={row} colored={colored?.[row.line - 1]} selection={selection} />
              {below(row.line)}
            </li>
          ));
        })}
      </ol>
      <p ref={endRef} className="visually-hidden" tabIndex={-1}>
        End of {path}
      </p>
    </figure>
  );
}

interface RowProps {
  path: string;
  row: DiffRow;
  colored: ColoredLine | undefined;
  selection: LineSelection | null;
}

/** The button lies over the code, so the code stays the same element whether there is one or not. */
function Row({ path, row, colored, selection }: RowProps) {
  const { line, kind, text, number } = row;
  const isSelected = selection?.selected?.file === path && selection.selected.line === line;
  const spokenPlace = `${spokenKinds[kind]} ${number}`;
  const canSelect = selection !== null && text.trim() !== '';
  return (
    <div
      className={`code-line review-line${isSelected ? ' code-line--selected' : ''}`}
      data-kind={kind}
    >
      {canSelect && (
        <button
          type="button"
          className="review-line__select"
          aria-label={`${spokenPlace}: ${text.trim()}`}
          aria-pressed={isSelected}
          onClick={(event) =>
            selection.toggle(
              { file: path, line, isByKeyboard: event.detail === 0 },
              event.currentTarget,
            )
          }
        />
      )}
      {!canSelect && kind !== 'same' && <span className="visually-hidden">{spokenPlace}: </span>}
      <span className="code-line__number" aria-hidden="true">
        {number}
      </span>
      <span className="diff-line__sign" aria-hidden="true">
        {signs[kind]}
      </span>
      <code className="code-line__text" aria-hidden={canSelect}>
        <CodeText text={text} colored={colored} />
      </code>
    </div>
  );
}
