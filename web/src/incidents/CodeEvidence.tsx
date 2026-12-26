import { useState } from 'react';
import { CodeFile } from '../bug-hunt/CodeFile.tsx';
import { ConfirmLine } from '../bug-hunt/ConfirmLine.tsx';
import type { LineRef } from '../bug-hunt/round.ts';
import { useLineSelection } from '../bug-hunt/useLineSelection.ts';
import type { Investigation } from './investigation.ts';
import type { IncidentRecording } from './recording.ts';

interface CodeEvidenceProps {
  incident: Pick<IncidentRecording, 'files' | 'fault'>;
  investigation: Pick<Investigation, 'stage' | 'wrongLines'>;
  /** Called when a line is selected, before the player says it's the cause. */
  onSelectLine: () => void;
  onAccuse: (line: LineRef) => void;
}

export function CodeEvidence({
  incident,
  investigation,
  onSelectLine,
  onAccuse,
}: CodeEvidenceProps) {
  const { files, fault } = incident;
  const { stage, wrongLines } = investigation;
  const isHunting = stage === 'find-the-cause';
  const [openPath, setOpenPath] = useState(files[0]?.path);
  const selection = useLineSelection(onSelectLine);
  const file = files.find(({ path }) => path === openPath);

  return (
    <>
      <p className="evidence__about">
        The code that’s live right now.{' '}
        {isHunting ? (
          'One line in it causes this.'
        ) : (
          <span className="right-answer">
            The cause is on line {fault.line} of {fault.file}.
          </span>
        )}
      </p>
      <div className="file-picker" role="group" aria-label="Files">
        {files.map(({ path }) => (
          <button
            key={path}
            type="button"
            aria-pressed={path === openPath}
            onClick={() => {
              setOpenPath(path);
              selection.reset();
            }}
          >
            {path.split('/').at(-1)}
          </button>
        ))}
      </div>
      {file && (
        <CodeFile
          file={file}
          probes={[]}
          round={{
            stage: isHunting ? 'find-the-line' : 'pick-the-fix',
            openedProbeIds: [],
            wrongLines,
          }}
          fault={fault}
          isScored={false}
          selection={selection}
        />
      )}
      {isHunting && (
        <ConfirmLine selection={selection} onConfirm={onAccuse}>
          Select a line. It only counts once you confirm it.
        </ConfirmLine>
      )}
    </>
  );
}
