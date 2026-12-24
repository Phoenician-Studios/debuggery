import { useState } from 'react';
import { CodeFile } from '../bug-hunt/CodeFile.tsx';
import type { LineRef } from '../bug-hunt/round.ts';
import type { Investigation } from './investigation.ts';
import type { IncidentRecording } from './recording.ts';

interface CodeEvidenceProps {
  incident: Pick<IncidentRecording, 'files' | 'fault'>;
  investigation: Pick<Investigation, 'stage' | 'wrongLines'>;
  onAccuse: (line: LineRef) => void;
}

export function CodeEvidence({ incident, investigation, onAccuse }: CodeEvidenceProps) {
  const { files, fault } = incident;
  const { stage, wrongLines } = investigation;
  const isHunting = stage === 'find-the-cause';
  const [openPath, setOpenPath] = useState(files[0]?.path);
  const file = files.find(({ path }) => path === openPath);

  return (
    <>
      <p className="evidence__about">
        The code that’s live right now.{' '}
        {isHunting
          ? 'When you think you’ve found the line that causes this, click it.'
          : `The cause is on line ${fault.line} of ${fault.file}.`}
      </p>
      <div className="file-picker" role="group" aria-label="Files">
        {files.map(({ path }) => (
          <button
            key={path}
            type="button"
            aria-pressed={path === openPath}
            onClick={() => setOpenPath(path)}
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
          onMove={(move) => move.type === 'accuse-line' && onAccuse(move.line)}
        />
      )}
    </>
  );
}
