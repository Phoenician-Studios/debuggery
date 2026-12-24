import type { ColoredLine } from '../code/coloredLine.ts';
import { FileTab } from '../code/FileTab.tsx';
import type { Probe, Recording } from '../levels/recording.ts';
import { CodeText } from './CodeText.tsx';
import { ProbeMarker } from './ProbeMarker.tsx';
import { isSameLine, type LineRef, type RoundAction, type RoundState } from './round.ts';

interface CodeFileProps {
  file: Recording['files'][number];
  /** The Probes that sit in this file. */
  probes: readonly Probe[];
  round: Pick<RoundState, 'stage' | 'openedProbeIds' | 'wrongLines'>;
  isScored: boolean;
  fault: LineRef;
  onMove: (action: RoundAction) => void;
}

/**
 * One source file. While the player is hunting, every line is a button they can accuse.
 * Lines already ruled out are marked, and once the bug is found its line is highlighted.
 * After solving, every Probe opens so the player can see what each one would have shown.
 */
export function CodeFile({ file, probes, round, isScored, fault, onMove }: CodeFileProps) {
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
          const isFoundFault = !isHunting && isSameLine(ref, fault);
          const lineClass = [
            'code-line',
            isRuledOut && 'code-line--ruled-out',
            isFoundFault && 'code-line--fault',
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
                  onOpen={(probeId) => onMove({ type: 'open-probe', probeId })}
                />
              ))}
              <LineContent
                number={ref.line}
                text={text}
                colored={colored?.[index]}
                className={lineClass}
                canAccuse={isHunting && !isRuledOut && text.trim() !== ''}
                onAccuse={() => onMove({ type: 'accuse-line', line: ref })}
              />
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

interface LineContentProps {
  number: number;
  text: string;
  colored: ColoredLine | undefined;
  className: string;
  canAccuse: boolean;
  onAccuse: () => void;
}

function LineContent({ number, text, colored, className, canAccuse, onAccuse }: LineContentProps) {
  const content = (
    <>
      <span className="code-line__number" aria-hidden="true">
        {number}
      </span>{' '}
      <code className="code-line__text">
        <CodeText text={text} colored={colored} />
      </code>
    </>
  );
  if (!canAccuse) return <div className={className}>{content}</div>;
  return (
    <button
      type="button"
      className={`${className} code-line--accusable`}
      aria-label={`Line ${number}: ${text.trim()}`}
      onClick={onAccuse}
    >
      {content}
    </button>
  );
}
