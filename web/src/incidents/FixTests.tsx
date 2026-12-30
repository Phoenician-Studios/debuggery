import type { FixTest } from '../catalog/incidentRecording.ts';

/** What the Hidden tests said about the fix the player picked last. */
export function FixTests({ tests }: { tests: readonly FixTest[] }) {
  const failed = tests.filter(({ passed }) => !passed).length;
  return (
    <section className="fix-tests" aria-labelledby="fix-tests-heading">
      <h2 id="fix-tests-heading">
        We ran {tests.length} more tests on that fix.{' '}
        {failed === 0 ? 'All passed.' : `${failed} failed.`}
      </h2>
      <ul>
        {tests.map(({ name, passed }) => (
          <li key={name} data-passed={passed}>
            <span className="fix-tests__verdict">{passed ? 'Pass' : 'Fail'}</span> {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
