import { Prose } from '../practice/Prose.tsx';
import type { TestResult } from '../runner/project.ts';

interface TestResultsProps {
  tests: readonly TestResult[];
  /** Hints in Markdown, by the name of the test. */
  hints: Readonly<Record<string, string>>;
}

/** How each test went. Only the first failure offers its hint, because that's the one to fix next. */
export function TestResults({ tests, hints }: TestResultsProps) {
  if (tests.length === 0) return null;
  const firstFailure = tests.find((test) => !test.passed);
  const hint = firstFailure && hints[firstFailure.name];
  return (
    <ul className="test-results">
      {tests.map(({ name, passed, message }) => (
        <li key={name} data-passed={passed}>
          <span className="test-results__verdict">{passed ? 'Pass' : 'Fail'}</span> {name}
          {message && <pre>{message}</pre>}
          {hint && name === firstFailure.name && (
            <details className="test-results__hint">
              <summary>Hint for this test</summary>
              <Prose markdown={hint} />
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
