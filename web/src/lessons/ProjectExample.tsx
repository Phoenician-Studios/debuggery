import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { FileTab } from '../code/FileTab.tsx';
import { Output } from '../code/Output.tsx';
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
    <section className="example" aria-label={label}>
      {files.map(({ name, colored }) => (
        <figure key={name} className="code-file">
          <figcaption>
            <FileTab name={name} />
          </figcaption>
          <FileContents label={`${label}, ${name}`} lines={colored} />
        </figure>
      ))}
      <div className="console">
        <p className="console__label">Result</p>
        <Output text={output} />
      </div>
    </section>
  );
}

/** A file's code. Its imports are folded, because on a phone they can fill the first screen. */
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
