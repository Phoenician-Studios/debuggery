import { useEffect, useState, type ReactNode } from 'react';
import type { ColoredLine } from '../code/coloredLine.ts';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { colorCode } from '../editor/colorCode.ts';
import { findLanguage, type LanguageId } from '../languages/languages.ts';
import { Prose } from '../practice/Prose.tsx';
import { ProseHtml } from '../practice/ProseHtml.tsx';
import { loadOtherSolution, type LoadOtherSolution } from './loadOtherSolution.ts';
import type { OtherLanguage, OtherSolution } from './otherSolution.ts';
import type { Problem } from './problem.ts';

interface WrittenSolutionProps {
  code: string;
  language: Problem['language'];
  /** Markdown, for what's only true in TypeScript. */
  notes?: string | undefined;
  /** What explains the solution in every language. */
  children: ReactNode;
}

/** The solution in the language that players write theirs in. */
export function WrittenSolution({ code, language, notes, children }: WrittenSolutionProps) {
  return (
    <>
      <ReferenceSolution lines={colorCode(code.trimEnd(), language)} />
      {children}
      {notes && (
        <LanguageNotes language="typescript">
          <Prose markdown={notes} />
        </LanguageNotes>
      )}
    </>
  );
}

interface OtherSolutionCodeProps {
  problemId: string;
  language: OtherLanguage;
  /** What explains the solution in every language, so it's there before the code has arrived. */
  children: ReactNode;
  /** Only tests need another way. */
  load?: LoadOtherSolution;
}

/** The solution in Java or Python, which downloads when it's first shown. Needs a `key` per language. */
export function OtherSolutionCode({
  problemId,
  language,
  children,
  load = loadOtherSolution,
}: OtherSolutionCodeProps) {
  const [solution, setSolution] = useState<OtherSolution>();
  const [isMissing, setIsMissing] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    load(problemId, language).then(
      (arrived) => isCurrent && setSolution(arrived),
      () => isCurrent && setIsMissing(true),
    );
    return () => {
      isCurrent = false;
    };
  }, [problemId, language, load]);

  const { name } = findLanguage(language);
  return (
    <>
      {solution ? (
        <ReferenceSolution lines={solution.colored} />
      ) : (
        <p role="status">
          {isMissing
            ? `The ${name} solution didn’t load. Your code is saved, so check your connection and reload the page.`
            : `Loading the ${name} solution…`}
        </p>
      )}
      {children}
      {solution?.notesHtml && (
        <LanguageNotes language={language}>
          <ProseHtml html={solution.notesHtml} />
        </LanguageNotes>
      )}
    </>
  );
}

function LanguageNotes({ language, children }: { language: LanguageId; children: ReactNode }) {
  return (
    <>
      <h3>In {findLanguage(language).name}</h3>
      {children}
    </>
  );
}

function ReferenceSolution({ lines }: { lines: readonly ColoredLine[] }) {
  return <CodeViewer label="Reference solution" lines={lines} />;
}
