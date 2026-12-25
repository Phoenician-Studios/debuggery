import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { DiffView } from '../code/DiffView.tsx';
import type { FileDiff } from '../code/fileDiff.ts';
import { FileTab } from '../code/FileTab.tsx';
import { Output } from '../code/Output.tsx';
import type { ReactNode } from 'react';
import { splitImports } from './imports.ts';
import type { ProjectFile } from './lesson.ts';

interface ProjectExampleProps {
  /** Names the example for screen readers, such as "Example 2". */
  label: string;
  files: readonly Pick<ProjectFile, 'name' | 'colored'>[];
  output: string;
}

/** An example in several files, one under the other, with the result of running it. */
export function ProjectExample({ label, files, output }: ProjectExampleProps) {
  return (
    <ExampleWithResult label={label} output={output}>
      {files.map(({ name, colored }) => (
        <figure key={name} className="code-file">
          <figcaption>
            <FileTab name={name} />
          </figcaption>
          <FileContents label={`${label}, ${name}`} lines={colored} />
        </figure>
      ))}
    </ExampleWithResult>
  );
}

interface ChangedExampleProps {
  label: string;
  diff: FileDiff;
  output: string;
}

/** What changes in the example before it, with the result of running that again. */
export function ChangedExample({ label, diff, output }: ChangedExampleProps) {
  return (
    <ExampleWithResult label={label} output={output}>
      <DiffView diff={diff} />
    </ExampleWithResult>
  );
}

interface ExampleWithResultProps {
  label: string;
  output: string;
  children: ReactNode;
}

function ExampleWithResult({ label, output, children }: ExampleWithResultProps) {
  return (
    <section className="example" aria-label={label}>
      {children}
      <div className="console">
        <p className="console__label">Result</p>
        <Output text={output} />
      </div>
    </section>
  );
}

/** A file's code. Many imports are folded, because on a phone they can fill the first screen. */
function FileContents({ label, lines }: { label: string; lines: readonly ColoredLine[] }) {
  const { imports, importCount, code, linesBeforeCode } = splitImports(lines);
  return (
    <>
      {importCount > 0 && (
        <details className="code-file__imports">
          <summary>{importCount === 1 ? '1 import' : `${importCount} imports`}</summary>
          <CodeViewer label={`${label}, imports`} lines={imports} />
        </details>
      )}
      <CodeViewer label={label} lines={code} linesBefore={linesBeforeCode} />
    </>
  );
}
