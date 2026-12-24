import { CodeViewer } from '../code/CodeViewer.tsx';
import { colorCode } from '../editor/colorCode.ts';
import { PatternNote } from '../patterns/PatternNote.tsx';
import { Prose } from '../practice/Prose.tsx';
import type { Problem } from './problem.ts';

interface SolutionProps {
  problem: Problem;
  /** False when the page already names the pattern. */
  showsPattern: boolean;
}

/** The reference solution, folded away until the player asks for it. */
export function Solution({ problem, showsPattern }: SolutionProps) {
  return (
    <details>
      <summary>Show a solution</summary>
      {showsPattern && problem.pattern && <PatternNote label="Pattern" pattern={problem.pattern} />}
      <h2>One way to write it</h2>
      <CodeViewer
        label="Reference solution"
        lines={colorCode(problem.solution.trimEnd(), 'typescript')}
      />
      <Prose markdown={problem.approach} />
      <h3>Mistakes the hidden tests look for</h3>
      <ul>
        {problem.nearMisses.map(({ id, why }) => (
          <li key={id}>
            <Prose markdown={why} />
          </li>
        ))}
      </ul>
    </details>
  );
}
