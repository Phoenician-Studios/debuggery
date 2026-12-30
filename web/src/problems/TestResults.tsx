import { Prose } from '../practice/Prose.tsx';
import type { TestResult } from '../runner/project.ts';
import { ComparedResults } from './ComparedResults.tsx';
import { ComparedValues } from './ComparedValues.tsx';

interface TestResultsProps {
  tests: readonly TestResult[];
  /** Hints in Markdown, by the name of the test. */
  hints: Readonly<Record<string, string>>;
}

/**
 * How each test went. Only the first failure starts open and offers its hint, because that's the
 * one to fix next.
 */
export function TestResults({ tests, hints }: TestResultsProps) {
  if (tests.length === 0) return null;
  const firstFailure = tests.find((test) => !test.passed);
  return (
    <ul className="test-results">
      {tests.map((test) => (
        <li key={test.name} data-passed={test.passed}>
          <Result
            test={test}
            hint={test === firstFailure ? hints[test.name] : undefined}
            startsOpen={test === firstFailure}
          />
        </li>
      ))}
    </ul>
  );
}

interface ResultProps {
  test: TestResult;
  hint: string | undefined;
  startsOpen: boolean;
}

function Result({ test: { name, passed, message, comparison }, hint, startsOpen }: ResultProps) {
  const verdict = (
    <>
      <span className="test-results__verdict">{passed ? 'Pass' : 'Fail'}</span> {name}
    </>
  );
  if (!message && !comparison && !hint) return verdict;
  return (
    <details className="test-results__failure" open={startsOpen}>
      <summary>
        <span>{verdict}</span>
      </summary>
      {message && (comparison ? <p>{message}</p> : <pre>{message}</pre>)}
      {comparison?.kind === 'tables' && <ComparedResults comparison={comparison} />}
      {comparison?.kind === 'values' && <ComparedValues comparison={comparison} />}
      {hint && (
        <details className="test-results__hint">
          <summary>Hint for this test</summary>
          <Prose markdown={hint} />
        </details>
      )}
    </details>
  );
}
