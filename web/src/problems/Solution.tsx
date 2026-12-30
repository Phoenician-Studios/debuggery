import { useState } from 'react';
import { LanguageSwitch } from '../language-switch/LanguageSwitch.tsx';
import { useSavedLanguage } from '../languages/useSavedLanguage.ts';
import { PatternNote } from '../patterns/PatternNote.tsx';
import { Prose } from '../practice/Prose.tsx';
import type { KeyValueStore } from '../storage/store.ts';
import { useControlStyle } from '../useIsTakenOver.ts';
import { splitApproach } from './lastQuestion.ts';
import { LastQuestionText } from './LastQuestionText.tsx';
import { hasOtherSolutions } from './loadOtherSolution.ts';
import type { Problem } from './problem.ts';
import { OtherSolutionCode, WrittenSolution } from './SolutionCode.tsx';

interface SolutionProps {
  problem: Problem;
  /** A solved Problem's page already names the pattern and asks the last question. */
  isSolved: boolean;
  store: KeyValueStore;
}

/**
 * The reference solution, once the player asks for it. Until then it isn't on the page at all, because
 * the browser's search and search engines also read what's folded away.
 */
export function Solution(props: SolutionProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <details
      style={useControlStyle()}
      onToggle={({ currentTarget }) => setIsOpen(currentTarget.open)}
    >
      <summary>
        Show a solution
        {hasOtherSolutions(props.problem.id) && ' in TypeScript, Java or Python'}
      </summary>
      {isOpen && <SolutionNotes {...props} />}
    </details>
  );
}

function SolutionNotes({ problem, isSolved, store }: SolutionProps) {
  const [language, chooseLanguage] = useSavedLanguage(store);
  const hasOthers = hasOtherSolutions(problem.id);
  const { approach, question } = splitApproach(problem.approach);
  return (
    <>
      {!isSolved && problem.pattern && <PatternNote label="Pattern" pattern={problem.pattern} />}
      <h2>One way to write it</h2>
      {hasOthers && <LanguageSwitch language={language} onChange={chooseLanguage} />}
      {!hasOthers && problem.language === 'typescript' && language !== 'typescript' && (
        <p>This problem only has a solution in TypeScript, because {problem.typeScriptOnly}.</p>
      )}
      {hasOthers && language !== 'typescript' ? (
        <OtherSolutionCode key={language} problemId={problem.id} language={language}>
          <Prose markdown={approach} />
        </OtherSolutionCode>
      ) : (
        <WrittenSolution
          code={problem.solution}
          language={problem.language}
          notes={problem.typeScriptNotes}
        >
          <Prose markdown={approach} />
        </WrittenSolution>
      )}
      {!isSolved && question && <LastQuestionText question={question} />}
      <h3>Mistakes the hidden tests look for</h3>
      <ul>
        {problem.nearMisses.map(({ id, why }) => (
          <li key={id}>
            <Prose markdown={why} />
          </li>
        ))}
      </ul>
    </>
  );
}
