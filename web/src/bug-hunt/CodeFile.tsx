import type { ColoredLine } from '../code/coloredLine.ts';
import { FileTab } from '../code/FileTab.tsx';
import type { Probe, Recording } from '../levels/recording.ts';
import { canBeCause } from './canBeCause.ts';
import { CodeText } from './CodeText.tsx';
import { ProbeMarker } from './ProbeMarker.tsx';
import { isSameLine, type LineRef, type RoundState } from './round.ts';
import type { LineSelection } from './useLineSelection.ts';

interface CodeFileProps {
  file: Recording['files'][number];
  /** The Probes that sit in this file. */
  probes: readonly Probe[];
  round: Pick<RoundState, 'stage' | 'openedProbeIds' | 'wrongLines'>;
  isScored: boolean;
  fault: LineRef;
  selection: LineSelection;
  onOpenProbe?: (probeId: string) => void;
}

/**
 * One source file. While the player is hunting, every line that can be the cause is a button that
 * selects it. Lines already ruled out are marked, and once the bug is found its line turns green.
 * After solving, every Probe opens so the player can see what each one would have shown.
 */
export function CodeFile({
  file,
  probes,
  round,
  isScored,
  fault,
  selection,
  onOpenProbe,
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
          const probesHere = probes.filter((probe) => probe.line === ref.line);
          const isRuledOut = round.wrongLines.some((wrong) => isSameLine(wrong, ref));
          const isFound = !isHunting && isSameLine(ref, fault);
          const isSelected =
            isHunting && selection.selected !== null && isSameLine(ref, selection.selected);
          const lineClass = [
            'code-line',
            isRuledOut && 'code-line--ruled-out',
            isFound && 'code-line--found',
            isSelected && 'code-line--selected',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <li key={ref.line} className="code-file__row">
              {probesHere.map((probe) => (
                <ProbeMarker
                  key={probe.id}
                  probe={probe}
                  isOpen={round.stage === 'solved' || round.openedProbeIds.includes(probe.id)}
                  canOpen={round.stage !== 'solved'}
                  isScored={isScored}
                  onOpen={(probeId) => onOpenProbe?.(probeId)}
                />
              ))}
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
