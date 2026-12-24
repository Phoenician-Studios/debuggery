import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { Output } from '../code/Output.tsx';

interface ReadOnlyExampleProps {
  /** Names the example for screen readers, such as "Example 2". */
  label: string;
  colored: readonly ColoredLine[];
  output: string;
}

/** Code from a lesson that can't run in a browser, with what it printed when CI ran it. */
export function ReadOnlyExample({ label, colored, output }: ReadOnlyExampleProps) {
  return (
    <section className="example" aria-label={label}>
      <CodeViewer label={`${label}, code`} lines={colored} />
      <div className="console">
        <p className="console__label">Prints</p>
        <Output text={output} />
      </div>
    </section>
  );
}
