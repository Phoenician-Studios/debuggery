import { Example } from '../lessons/Example.tsx';
import { ReadOnlyExample } from '../lessons/ReadOnlyExample.tsx';
import type { StartRun } from '../runner/useProjectRunner.ts';
import type { LanguageId } from './languages.ts';

interface LanguageExampleProps {
  label: string;
  language: LanguageId;
  code: string;
  output: string;
  startRun?: StartRun | undefined;
}

/** Code the reader can run when it's TypeScript, and only read when it's Java or Python. */
export function LanguageExample({ language, startRun, ...example }: LanguageExampleProps) {
  return language === 'typescript' ? (
    <Example {...example} startRun={startRun} />
  ) : (
    <ReadOnlyExample {...example} language={language} />
  );
}
