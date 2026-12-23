import type { TestResult } from '../runner/project.ts';

export function TestResults({ tests }: { tests: readonly TestResult[] }) {
  if (tests.length === 0) return null;
  return (
    <ul className="test-results">
      {tests.map(({ name, passed, message }) => (
        <li key={name} data-passed={passed}>
          <span className="test-results__verdict">{passed ? 'Pass' : 'Fail'}</span> {name}
          {message && <pre>{message}</pre>}
        </li>
      ))}
    </ul>
  );
}
