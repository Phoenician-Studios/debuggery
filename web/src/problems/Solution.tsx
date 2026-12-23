import { CodeViewer } from '../code/CodeViewer.tsx';
import { colorCode } from '../editor/colorCode.ts';
import { Prose } from '../practice/Prose.tsx';
import type { Problem } from './problem.ts';

/** The reference solution, folded away until the player asks for it. */
export function Solution({ problem }: { problem: Problem }) {
  return (
    <details>
      <summary>Show a solution</summary>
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
