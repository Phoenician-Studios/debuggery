import { CodeViewer } from '../editor/CodeViewer.tsx';
import type { CodeLanguage } from '../editor/languages.ts';

interface ReadOnlyExampleProps {
  /** Names the example for screen readers, such as "Example 2". */
  label: string;
  code: string;
  output: string;
  language: CodeLanguage;
}

/** Code from a lesson that can't run in a browser, with what it printed when CI ran it. */
export function ReadOnlyExample({ label, code, output, language }: ReadOnlyExampleProps) {
  return (
    <section className="example" aria-label={label}>
      <CodeViewer label={`${label}, code`} code={code} language={language} />
      <div className="console">
        <p className="console__label">Prints</p>
        <pre>{output}</pre>
      </div>
    </section>
  );
}
