import type { TypeReport } from './useTypeErrors.ts';

/**
 * What TypeScript found, in words. The editor underlines the same places, but that's no help to
 * someone who can't see it or can't hover.
 */
export function TypeErrors({ report }: { report: TypeReport }) {
  const errors = report.status === 'checked' ? report.errors : [];
  return (
    <section className="type-errors" aria-label="Type errors">
      <p role="status" className="type-errors__summary">
        {summarize(report)}
      </p>
      {errors.length > 0 && (
        <ul>
          {errors.map(({ from, line, message }, index) => (
            <li key={`${from}-${index}`}>
              <span className="type-errors__line">Line {line}</span> {message}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function summarize(report: TypeReport): string {
  if (report.status === 'not-started') return 'Type errors show here once you start typing.';
  if (report.status === 'loading') return 'Loading the type checker…';
  if (report.status === 'unavailable') {
    return 'The type checker didn’t load. You can still run the tests.';
  }
  const count = report.errors.length;
  if (count === 0) return 'No type errors.';
  return `TypeScript found ${count} ${count === 1 ? 'error' : 'errors'}. You can still run the tests.`;
}
