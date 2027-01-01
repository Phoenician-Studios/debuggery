import type { ReactNode } from 'react';
import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { FileTab } from '../code/FileTab.tsx';
import { editorKeys } from './editorKeys.ts';

interface CodeWithNoteProps {
  label: string;
  fileName: string;
  lines: readonly ColoredLine[];
  /** Why it's only there to read. */
  children: ReactNode;
}

/** Code to read, in the place and the size of an editor with that code in it. */
export function CodeWithNote({ label, fileName, lines, children }: CodeWithNoteProps) {
  return (
    <div className="editor">
      <div className="editor__code">
        <FileTab name={fileName} />
        <CodeViewer label={label} lines={lines} />
      </div>
      <div className="editor__notes">
        {children}
        {/* The editor's own note can take more lines, and it has to fit in the same room. */}
        <p className="editor__note" style={{ visibility: 'hidden' }}>
          {editorKeys}
        </p>
      </div>
    </div>
  );
}
