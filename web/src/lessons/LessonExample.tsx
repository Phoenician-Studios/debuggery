import { LanguageExample } from '../dsa/LanguageExample.tsx';
import { findLanguage, type LanguageId } from '../languages/languages.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { Example } from './Example.tsx';
import type { ExamplePart } from './lesson.ts';
import { ChangedExample, ProjectExample } from './ProjectExample.tsx';
import { ReadOnlyExample } from './ReadOnlyExample.tsx';

interface LessonExampleProps {
  /** Names the example for screen readers, such as "Example 2". */
  label: string;
  part: ExamplePart;
  /** For an example that's in every language, the one to show. */
  language: LanguageId;
  /** Whether an example that's in one language can run on the page. */
  runsInBrowser: boolean;
  startRun?: StartRun | undefined;
}

/** An example of any kind, with what it prints. */
export function LessonExample({
  label,
  part,
  language,
  runsInBrowser,
  startRun,
}: LessonExampleProps) {
  switch (part.kind) {
    case 'project':
      return <ProjectExample label={label} files={part.files} output={part.output} />;
    case 'change':
      return <ChangedExample label={label} diff={part.diff} output={part.output} />;
    case 'example-in-every-language':
      return (
        <LanguageExample
          // A new one for each language, so nothing typed in one ends up in another.
          key={language}
          label={`${label}, in ${findLanguage(language).name}`}
          language={language}
          code={part.code[language]}
          colored={part.colored[language]}
          output={part.output}
          startRun={startRun}
        />
      );
    case 'example':
      return runsInBrowser ? (
        <Example
          label={label}
          code={part.code}
          colored={part.colored}
          output={part.output}
          startRun={startRun}
        />
      ) : (
        <ReadOnlyExample label={label} colored={part.colored} output={part.output} />
      );
  }
}
