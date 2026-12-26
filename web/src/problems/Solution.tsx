import { useState } from 'react';
import { CodeViewer } from '../code/CodeViewer.tsx';
import { colorCode } from '../editor/colorCode.ts';
import { PatternNote } from '../patterns/PatternNote.tsx';
import { Prose } from '../practice/Prose.tsx';
import { useControlStyle } from '../useIsTakenOver.ts';
import { splitApproach } from './lastQuestion.ts';
import type { Problem } from './problem.ts';

interface SolutionProps {
  problem: Problem;
  /** A solved Problem's page already names the pattern and asks the last question. */
  isSolved: boolean;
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
      <summary>Show a solution</summary>
      {isOpen && <SolutionNotes {...props} />}
    </details>
  );
}

function SolutionNotes({ problem, isSolved }: SolutionProps) {
  return (
    <>
      {!isSolved && problem.pattern && <PatternNote label="Pattern" pattern={problem.pattern} />}
      <h2>One way to write it</h2>
      <CodeViewer
        label="Reference solution"
        lines={colorCode(problem.solution.trimEnd(), 'typescript')}
      />
      <Prose markdown={isSolved ? splitApproach(problem.approach).approach : problem.approach} />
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
