import type { ColoredLine } from '../code/coloredLine.ts';
import { Example } from '../lessons/Example.tsx';
import { ReadOnlyExample } from '../lessons/ReadOnlyExample.tsx';
import type { StartRun } from '../runner/useProjectRunner.ts';
import type { LanguageId } from '../languages/languages.ts';

interface LanguageExampleProps {
  label: string;
  language: LanguageId;
  code: string;
  colored: readonly ColoredLine[];
  output: string;
  startRun?: StartRun | undefined;
}

/** Code the reader can run when it's TypeScript, and only read when it's Java or Python. */
export function LanguageExample({ language, code, startRun, ...example }: LanguageExampleProps) {
  return language === 'typescript' ? (
    <Example {...example} code={code} startRun={startRun} />
  ) : (
    <ReadOnlyExample {...example} />
  );
}
