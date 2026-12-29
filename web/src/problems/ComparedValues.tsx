import type { Piece, ValueComparison } from '../runner/project.ts';

/** The value a test expected above the one it got, with the differences marked. */
export function ComparedValues({ comparison }: { comparison: ValueComparison }) {
  return (
    <dl className="compared-values">
      <Value title="Expected" kind="expected" pieces={comparison.expected} />
      <Value title="Received" kind="received" pieces={comparison.received} />
    </dl>
  );
}

interface ValueProps {
  title: string;
  kind: 'expected' | 'received';
  pieces: readonly Piece[];
}

function Value({ title, kind, pieces }: ValueProps) {
  return (
    <div data-kind={kind}>
      <dt>{title}</dt>
      <dd>
        {pieces.map(({ text, differs }, index) =>
          differs ? <mark key={index}>{text}</mark> : <span key={index}>{text}</span>,
        )}
      </dd>
    </div>
  );
}
